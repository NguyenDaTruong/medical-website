const { getPool, sql } = require('../config/db');
const { HttpError } = require('../middleware/errorHandler');
const { normalizePhone, isValidPhone } = require('../utils/phone');
const { sha256Hex, randomOtp6, randomTokenHex } = require('../utils/cryptoHash');
const { sendSms, sendEmail } = require('./notification.service');

const OTP_TTL_MINUTES = 5;
const SESSION_TTL_HOURS = 24;
const MAX_OTP_PER_WINDOW = 3;
const WINDOW_MINUTES = 10;

const sanitizeChannel = (c) => {
  const v = String(c || '').toLowerCase().trim();
  if (v === 'sms' || v === 'email') return v;
  return 'sms';
};

const countRecentOtps = async (pool, phone) => {
  const r = await pool
    .request()
    .input('phone', sql.VarChar(20), phone)
    .input('win', sql.Int, WINDOW_MINUTES)
    .query(`
      SELECT COUNT(*) AS c
      FROM OtpSessions
      WHERE phone = @phone
        AND created_at >= DATEADD(MINUTE, -@win, GETDATE());
    `);
  return Number(r.recordset[0].c || 0);
};

const sendOtp = async ({ phone: rawPhone, channel: rawChannel, email }) => {
  const phone = normalizePhone(rawPhone);
  if (!phone || !isValidPhone(phone)) {
    throw new HttpError(400, 'Số điện thoại không hợp lệ');
  }
  const channel = sanitizeChannel(rawChannel);

  if (channel === 'email') {
    const em = String(email || '').trim();
    if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
      throw new HttpError(400, 'Vui lòng nhập email hợp lệ để nhận mã OTP');
    }
  }

  const pool = await getPool();
  const recent = await countRecentOtps(pool, phone);
  if (recent >= MAX_OTP_PER_WINDOW) {
    throw new HttpError(
      429,
      `Vui lòng thử lại sau. Giới hạn ${MAX_OTP_PER_WINDOW} lần gửi OTP / ${WINDOW_MINUTES} phút.`,
    );
  }

  const otpPlain = randomOtp6();
  const otpHash = sha256Hex(`${phone}:${otpPlain}`);
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

  await pool
    .request()
    .input('phone', sql.VarChar(20), phone)
    .input('channel', sql.VarChar(10), channel)
    .input('target_email', sql.VarChar(100), channel === 'email' ? String(email).trim() : null)
    .input('otp_hash', sql.VarChar(64), otpHash)
    .input('expires_at', sql.DateTime, expiresAt)
    .query(`
      INSERT INTO OtpSessions (phone, channel, target_email, otp_hash, expires_at)
      VALUES (@phone, @channel, @target_email, @otp_hash, @expires_at);
    `);

  if (channel === 'sms') {
    await sendSms(phone, `Ma OTP cua ban la ${otpPlain}. Het han sau ${OTP_TTL_MINUTES} phut.`);
  } else {
    await sendEmail({
      to: String(email).trim(),
      subject: 'Ma OTP xac thuc dat lich',
      text: `Ma OTP cua ban la: ${otpPlain}\nHet han sau ${OTP_TTL_MINUTES} phut.`,
    });
  }

  return {
    channel,
    expires_in_seconds: OTP_TTL_MINUTES * 60,
  };
};

const verifyOtp = async ({ phone: rawPhone, otp: rawOtp }) => {
  const phone = normalizePhone(rawPhone);
  const otp = String(rawOtp || '').trim();
  if (!phone || !isValidPhone(phone)) {
    throw new HttpError(400, 'Số điện thoại không hợp lệ');
  }
  if (!/^\d{6}$/.test(otp)) {
    throw new HttpError(400, 'Mã OTP phải gồm 6 chữ số');
  }

  const pool = await getPool();
  const otpHash = sha256Hex(`${phone}:${otp}`);

  const found = await pool
    .request()
    .input('phone', sql.VarChar(20), phone)
    .input('otp_hash', sql.VarChar(64), otpHash)
    .query(`
      SELECT TOP 1 otp_id, expires_at, is_used
      FROM OtpSessions
      WHERE phone = @phone AND otp_hash = @otp_hash
      ORDER BY otp_id DESC;
    `);

  const row = found.recordset[0];
  if (!row || row.is_used) {
    throw new HttpError(400, 'Mã OTP không đúng hoặc đã được sử dụng');
  }
  if (new Date(row.expires_at) < new Date()) {
    throw new HttpError(400, 'Mã OTP đã hết hạn');
  }

  const sessionToken = randomTokenHex(32);
  const sessionHash = sha256Hex(sessionToken);
  const sessionExpires = new Date(Date.now() + SESSION_TTL_HOURS * 60 * 60 * 1000);

  await pool
    .request()
    .input('otp_id', sql.Int, row.otp_id)
    .input('session_hash', sql.VarChar(64), sessionHash)
    .input('session_expires', sql.DateTime, sessionExpires)
    .query(`
      UPDATE OtpSessions
      SET is_used = 1,
          session_token_hash = @session_hash,
          session_expires = @session_expires
      WHERE otp_id = @otp_id;
    `);

  return {
    token: sessionToken,
    expires_at: sessionExpires.toISOString(),
    expires_in_hours: SESSION_TTL_HOURS,
  };
};

module.exports = {
  sendOtp,
  verifyOtp,
  OTP_TTL_MINUTES,
  SESSION_TTL_HOURS,
};
