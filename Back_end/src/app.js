const express = require('express');
const cors = require('cors');

const serviceRoutes = require('./routes/service.routes');
const bookingRoutes = require('./routes/booking.routes');
const otpRoutes = require('./routes/otp.routes');
const guestRoutes = require('./routes/guest.routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use(cors({ origin: corsOrigin === '*' ? true : corsOrigin.split(',').map((s) => s.trim()) }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'API is running', time: new Date().toISOString() });
});

app.use('/api/services', serviceRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/otp', otpRoutes);
app.use('/api/guest', guestRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
