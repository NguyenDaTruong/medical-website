const VN_PHONE = /^0\d{9,10}$/;

const normalizePhone = (raw) => {
  if (raw === undefined || raw === null) return null;
  let s = String(raw).trim().replace(/[\s-]/g, '');
  if (!s) return null;
  if (s.startsWith('+84')) s = `0${s.slice(3)}`;
  if (s.startsWith('84') && s.length >= 10) s = `0${s.slice(2)}`;
  return s;
};

const isValidPhone = (normalized) => {
  if (!normalized) return false;
  if (VN_PHONE.test(normalized)) return true;
  // Thuê bao quốc tế / định dạng khác: cho phép số E.164 đơn giản
  return /^\+?[1-9]\d{7,14}$/.test(normalized);
};

module.exports = {
  normalizePhone,
  isValidPhone,
};
