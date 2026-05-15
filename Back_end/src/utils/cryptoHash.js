const crypto = require('crypto');

const sha256Hex = (value) =>
  crypto.createHash('sha256').update(String(value), 'utf8').digest('hex');

const randomTokenHex = (byteLength = 32) => crypto.randomBytes(byteLength).toString('hex');

const randomOtp6 = () => {
  const n = crypto.randomInt(0, 1_000_000);
  return String(n).padStart(6, '0');
};

module.exports = {
  sha256Hex,
  randomTokenHex,
  randomOtp6,
};
