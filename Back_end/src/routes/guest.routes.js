const express = require('express');
const ctrl = require('../controllers/guest.controller');
const { requireGuestSession } = require('../middleware/guestSession');

const router = express.Router();

router.get('/profile', ctrl.getProfile);
router.get('/orders', requireGuestSession, ctrl.listOrders);
router.get('/orders/:orderId', requireGuestSession, ctrl.getOrder);

module.exports = router;
