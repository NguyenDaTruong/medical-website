const guestService = require('../services/guest.service');

const getProfile = async (req, res, next) => {
  try {
    const phone = req.query.phone;
    const result = await guestService.getProfileByPhone(phone);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const listOrders = async (req, res, next) => {
  try {
    const rows = await guestService.listOrdersForPhone(req.guestPhone);
    res.json({ success: true, data: { orders: rows } });
  } catch (err) {
    next(err);
  }
};

const getOrder = async (req, res, next) => {
  try {
    const detail = await guestService.getOrderDetailForPhone(req.guestPhone, req.params.orderId);
    res.json({ success: true, data: detail });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getProfile,
  listOrders,
  getOrder,
};
