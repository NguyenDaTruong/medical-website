const express = require('express');
const ctrl = require('../controllers/booking.controller');

const router = express.Router();

router.post('/', ctrl.createBooking);

module.exports = router;
