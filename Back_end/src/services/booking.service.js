const { getPool, sql } = require('../config/db');
const { HttpError } = require('../middleware/errorHandler');
const { normalizePhone, isValidPhone } = require('../utils/phone');

const sanitizeText = (value, max) => {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  if (!trimmed) return null;
  return max ? trimmed.slice(0, max) : trimmed;
};

const validateGuestBookingInput = (input) => {
  const errors = [];

  const fullName = sanitizeText(input.full_name, 100);
  if (!fullName) errors.push({ field: 'full_name', message: 'Vui lòng nhập họ tên' });

  const phone = normalizePhone(input.phone);
  if (!phone) {
    errors.push({ field: 'phone', message: 'Vui lòng nhập số điện thoại' });
  } else if (!isValidPhone(phone)) {
    errors.push({ field: 'phone', message: 'Số điện thoại không hợp lệ' });
  }

  const gender = sanitizeText(input.gender, 10);
  if (!gender || !['male', 'female', 'other'].includes(gender)) {
    errors.push({ field: 'gender', message: 'Vui lòng chọn giới tính' });
  }

  let dobStr = sanitizeText(input.date_of_birth, 32);
  let dateOfBirth = null;
  if (!dobStr) {
    errors.push({ field: 'date_of_birth', message: 'Vui lòng nhập ngày sinh' });
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(dobStr)) {
    errors.push({ field: 'date_of_birth', message: 'Ngày sinh định dạng YYYY-MM-DD' });
  } else {
    dateOfBirth = dobStr;
  }

  const email = sanitizeText(input.email, 100);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push({ field: 'email', message: 'Email không hợp lệ' });
  }

  const province = sanitizeText(input.province, 100);
  if (!province) errors.push({ field: 'province', message: 'Vui lòng chọn tỉnh/thành' });

  const address = sanitizeText(input.address, 300);
  if (!address) errors.push({ field: 'address', message: 'Vui lòng nhập địa chỉ' });

  const visitReason = sanitizeText(input.visit_reason, undefined);
  if (!visitReason) errors.push({ field: 'visit_reason', message: 'Vui lòng nhập lý do khám / triệu chứng' });

  const healthNote = sanitizeText(input.health_note);

  const preferred = sanitizeText(input.preferred_time_slot, 20);
  if (!preferred || !['morning', 'afternoon', 'evening'].includes(preferred)) {
    errors.push({
      field: 'preferred_time_slot',
      message: 'Vui lòng chọn khung giờ (morning | afternoon | evening)',
    });
  }

  const paymentOption = sanitizeText(input.payment_option, 20);
  if (!paymentOption || !['pay_now', 'pay_later'].includes(paymentOption)) {
    errors.push({
      field: 'payment_option',
      message: 'Vui lòng chọn hình thức thanh toán',
    });
  }

  const consent = input.data_consent === true || input.data_consent === 'true' || input.data_consent === 1;
  if (!consent) {
    errors.push({
      field: 'data_consent',
      message: 'Vui lòng đồng ý chính sách xử lý dữ liệu cá nhân',
    });
  }

  const serviceId = Number(input.service_id);
  if (!Number.isInteger(serviceId) || serviceId <= 0) {
    errors.push({ field: 'service_id', message: 'Vui lòng chọn dịch vụ' });
  }

  if (errors.length) {
    throw new HttpError(400, 'Dữ liệu đặt lịch không hợp lệ', errors);
  }

  return {
    full_name: fullName,
    phone,
    gender,
    date_of_birth: dateOfBirth,
    email,
    province,
    address,
    visit_reason: visitReason,
    health_note: healthNote,
    preferred_time_slot: preferred,
    payment_option: paymentOption,
    data_consent: true,
    service_id: serviceId,
  };
};

const findActiveServiceById = async (tx, serviceId) => {
  const result = await tx
    .request()
    .input('service_id', sql.Int, serviceId)
    .query(`
      SELECT service_id, name, default_sessions, is_active
      FROM Services
      WHERE service_id = @service_id;
    `);
  const row = result.recordset[0];
  if (!row || !row.is_active) {
    throw new HttpError(404, 'Dịch vụ không tồn tại hoặc đã ngừng cung cấp');
  }
  return row;
};

const findPriceForServiceAndProvince = async (tx, serviceId, province) => {
  const result = await tx
    .request()
    .input('service_id', sql.Int, serviceId)
    .input('province', sql.NVarChar(100), province)
    .query(`
      SELECT price_per_session
      FROM ServicePrices
      WHERE service_id = @service_id AND province = @province;
    `);
  const row = result.recordset[0];
  if (!row) {
    throw new HttpError(
      400,
      `Chưa có giá dịch vụ cho tỉnh/thành "${province}". Vui lòng chọn tỉnh/thành khác hoặc liên hệ hỗ trợ.`,
    );
  }
  return Number(row.price_per_session);
};

const upsertGuestProfileTx = async (tx, payload) => {
  await tx
    .request()
    .input('phone', sql.VarChar(20), payload.phone)
    .input('full_name', sql.NVarChar(100), payload.full_name)
    .input('gender', sql.VarChar(10), payload.gender)
    .input('date_of_birth', sql.Date, new Date(`${payload.date_of_birth}T12:00:00`))
    .input('email', sql.VarChar(100), payload.email)
    .input('province', sql.NVarChar(100), payload.province)
    .input('address', sql.NVarChar(300), payload.address)
    .query(`
      IF EXISTS (SELECT 1 FROM GuestProfiles WHERE phone = @phone)
        UPDATE GuestProfiles SET
          full_name = @full_name,
          gender = @gender,
          date_of_birth = @date_of_birth,
          email = COALESCE(@email, email),
          province = @province,
          address = @address
        WHERE phone = @phone;
      ELSE
        INSERT INTO GuestProfiles (phone, full_name, gender, date_of_birth, email, province, address)
        VALUES (@phone, @full_name, @gender, @date_of_birth, @email, @province, @address);
    `);
};

const insertGuestOrderTx = async (tx, { service, pricePerSession, payload }) => {
  const totalSessions = service.default_sessions;
  const totalAmount = totalSessions * pricePerSession;

  const result = await tx
    .request()
    .input('guest_phone', sql.VarChar(20), payload.phone)
    .input('guest_name', sql.NVarChar(100), payload.full_name)
    .input('gender', sql.VarChar(10), payload.gender)
    .input('date_of_birth', sql.Date, new Date(`${payload.date_of_birth}T12:00:00`))
    .input('guest_email', sql.VarChar(100), payload.email)
    .input('service_id', sql.Int, service.service_id)
    .input('total_sessions', sql.Int, totalSessions)
    .input('price_per_session', sql.Decimal(10, 0), pricePerSession)
    .input('total_amount', sql.Decimal(12, 0), totalAmount)
    .input('province', sql.NVarChar(100), payload.province)
    .input('address', sql.NVarChar(300), payload.address)
    .input('visit_reason', sql.NVarChar(sql.MAX), payload.visit_reason)
    .input('health_note', sql.NVarChar(sql.MAX), payload.health_note)
    .input('preferred_time_slot', sql.VarChar(20), payload.preferred_time_slot)
    .input('payment_option', sql.VarChar(20), payload.payment_option)
    .input('data_consent', sql.Bit, 1)
    .query(`
      INSERT INTO Orders (
        guest_phone, guest_name, gender, date_of_birth, guest_email,
        service_id, total_sessions, price_per_session, total_amount,
        province, address, visit_reason, health_note,
        preferred_time_slot, payment_option, data_consent,
        status, payment_status
      )
      OUTPUT
        INSERTED.order_id,
        INSERTED.total_sessions,
        INSERTED.price_per_session,
        INSERTED.total_amount,
        INSERTED.status,
        INSERTED.payment_status,
        INSERTED.payment_option,
        INSERTED.created_at
      VALUES (
        @guest_phone, @guest_name, @gender, @date_of_birth, @guest_email,
        @service_id, @total_sessions, @price_per_session, @total_amount,
        @province, @address, @visit_reason, @health_note,
        @preferred_time_slot, @payment_option, @data_consent,
        'pending_assignment', 'pending'
      );
    `);

  return result.recordset[0];
};

const createGuestBooking = async (rawInput) => {
  const payload = validateGuestBookingInput(rawInput);
  const pool = await getPool();
  const tx = new sql.Transaction(pool);
  await tx.begin();
  try {
    const service = await findActiveServiceById(tx, payload.service_id);
    const pricePerSession = await findPriceForServiceAndProvince(
      tx,
      payload.service_id,
      payload.province,
    );
    await upsertGuestProfileTx(tx, payload);
    const order = await insertGuestOrderTx(tx, { service, pricePerSession, payload });
    await tx.commit();

    return {
      order_id: order.order_id,
      guest_phone: payload.phone,
      service_id: service.service_id,
      service_name: service.name,
      total_sessions: order.total_sessions,
      price_per_session: Number(order.price_per_session),
      total_amount: Number(order.total_amount),
      status: order.status,
      payment_status: order.payment_status,
      payment_option: order.payment_option,
      created_at: order.created_at,
    };
  } catch (err) {
    try {
      await tx.rollback();
    } catch (_) {
      /* ignore */
    }
    throw err;
  }
};

module.exports = {
  createGuestBooking,
};
