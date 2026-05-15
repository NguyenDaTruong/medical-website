const express = require('express');
const ctrl = require('../controllers/otp.controller');

const router = express.Router();

router.post('/send', ctrl.sendOtp);
router.post('/verify', ctrl.verifyOtp);

module.exports = router;
