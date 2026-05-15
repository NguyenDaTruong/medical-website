const otpService = require('../services/otp.service');

const sendOtp = async (req, res, next) => {
  try {
    const result = await otpService.sendOtp(req.body || {});
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const verifyOtp = async (req, res, next) => {
  try {
    const result = await otpService.verifyOtp(req.body || {});
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  sendOtp,
  verifyOtp,
};
