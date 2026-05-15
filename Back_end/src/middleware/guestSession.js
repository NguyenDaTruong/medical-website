const { getPool, sql } = require('../config/db');
const { HttpError } = require('./errorHandler');
const { sha256Hex } = require('../utils/cryptoHash');

const extractBearer = (req) => {
  const h = req.headers.authorization || req.headers.Authorization;
  if (!h || typeof h !== 'string') return null;
  const m = h.match(/^Bearer\s+(.+)$/i);
  return m ? m[1].trim() : null;
};

const requireGuestSession = async (req, res, next) => {
  try {
    const token = extractBearer(req);
    if (!token) {
      throw new HttpError(401, 'Thiếu phiên đăng nhập. Vui lòng xác thực OTP.');
    }
    const hash = sha256Hex(token);
    const pool = await getPool();
    const r = await pool
      .request()
      .input('h', sql.VarChar(64), hash)
      .query(`
        SELECT TOP 1 phone, session_expires
        FROM OtpSessions
        WHERE session_token_hash = @h AND is_used = 1
        ORDER BY otp_id DESC;
      `);
    const row = r.recordset[0];
    if (!row || !row.session_expires || new Date(row.session_expires) < new Date()) {
      throw new HttpError(401, 'Phiên đã hết hạn. Vui lòng xác thực OTP lại.');
    }
    req.guestPhone = row.phone;
    next();
  } catch (e) {
    next(e);
  }
};

module.exports = {
  requireGuestSession,
};
