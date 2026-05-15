const { getPool, sql } = require('../config/db');
const { HttpError } = require('../middleware/errorHandler');
const { normalizePhone, isValidPhone } = require('../utils/phone');

const getProfileByPhone = async (rawPhone) => {
  const phone = normalizePhone(rawPhone);
  if (!phone || !isValidPhone(phone)) {
    throw new HttpError(400, 'Số điện thoại không hợp lệ');
  }
  const pool = await getPool();
  const r = await pool
    .request()
    .input('phone', sql.VarChar(20), phone)
    .query(`
      SELECT TOP 1
        phone,
        full_name,
        gender,
        date_of_birth,
        email,
        province,
        address
      FROM GuestProfiles
      WHERE phone = @phone;
    `);
  const row = r.recordset[0];
  if (!row) return { found: false, phone };
  return {
    found: true,
    profile: {
      phone: row.phone,
      full_name: row.full_name,
      gender: row.gender,
      date_of_birth: row.date_of_birth ? row.date_of_birth.toISOString().slice(0, 10) : null,
      email: row.email,
      province: row.province,
      address: row.address,
    },
  };
};

const listOrdersForPhone = async (phone) => {
  const pool = await getPool();
  const r = await pool
    .request()
    .input('phone', sql.VarChar(20), phone)
    .query(`
      SELECT
        o.order_id,
        o.guest_name,
        o.guest_phone,
        o.status,
        o.payment_status,
        o.payment_option,
        o.total_sessions,
        o.created_at,
        s.name AS service_name
      FROM Orders o
      INNER JOIN Services s ON s.service_id = o.service_id
      WHERE o.guest_phone = @phone
      ORDER BY o.created_at DESC;
    `);
  return r.recordset.map((row) => ({
    ...row,
    created_at: row.created_at,
  }));
};

const getOrderDetailForPhone = async (phone, orderId) => {
  const id = Number(orderId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, 'order_id không hợp lệ');
  }
  const pool = await getPool();
  const orderRes = await pool
    .request()
    .input('phone', sql.VarChar(20), phone)
    .input('order_id', sql.Int, id)
    .query(`
      SELECT
        o.*,
        sv.name AS service_name
      FROM Orders o
      INNER JOIN Services sv ON sv.service_id = o.service_id
      WHERE o.order_id = @order_id AND o.guest_phone = @phone;
    `);
  const order = orderRes.recordset[0];
  if (!order) {
    throw new HttpError(404, 'Không tìm thấy đơn');
  }

  const sessRes = await pool
    .request()
    .input('order_id', sql.Int, id)
    .query(`
      SELECT
        session_id,
        session_number,
        scheduled_date,
        scheduled_time,
        status,
        completed_at,
        staff_note
      FROM Sessions
      WHERE order_id = @order_id
      ORDER BY session_number ASC;
    `);

  const repRes = await pool
    .request()
    .input('order_id', sql.Int, id)
    .query(`
      SELECT TOP 1
        report_id,
        recovery_level,
        summary,
        recommendation,
        need_more_sessions,
        created_at
      FROM TreatmentReports
      WHERE order_id = @order_id;
    `);

  return {
    order: {
      ...order,
      service_name: order.service_name,
      total_amount: Number(order.total_amount),
      price_per_session: Number(order.price_per_session),
    },
    sessions: sessRes.recordset,
    report: repRes.recordset[0] || null,
  };
};

module.exports = {
  getProfileByPhone,
  listOrdersForPhone,
  getOrderDetailForPhone,
};
