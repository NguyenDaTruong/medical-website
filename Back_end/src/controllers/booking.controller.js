const bookingService = require('../services/booking.service');

const createBooking = async (req, res, next) => {
  try {
    const order = await bookingService.createGuestBooking(req.body || {});
    res.status(201).json({
      success: true,
      message: 'Đặt lịch thành công. Chúng tôi sẽ liên hệ với bạn để xác nhận.',
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createBooking,
};
