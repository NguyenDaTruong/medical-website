import api from './api';

const guestTokenKey = 'guest_session_token';

export const getGuestToken = () => sessionStorage.getItem(guestTokenKey);

export const setGuestToken = (token) => {
  if (token) sessionStorage.setItem(guestTokenKey, token);
  else sessionStorage.removeItem(guestTokenKey);
};

export const guestAuthHeaders = () => {
  const t = getGuestToken();
  return t ? { Authorization: `Bearer ${t}` } : {};
};

export const createBooking = async (payload) => {
  const res = await api.post('/bookings', payload);
  return res.data;
};

export const fetchGuestProfile = async (phone) => {
  const res = await api.get('/guest/profile', { params: { phone } });
  return res.data;
};

export const sendOtp = async (payload) => {
  const res = await api.post('/otp/send', payload);
  return res.data;
};

export const verifyOtp = async (payload) => {
  const res = await api.post('/otp/verify', payload);
  return res.data;
};

export const listGuestOrders = async () => {
  const res = await api.get('/guest/orders', { headers: guestAuthHeaders() });
  return res.data;
};

export const getGuestOrder = async (orderId) => {
  const res = await api.get(`/guest/orders/${orderId}`, { headers: guestAuthHeaders() });
  return res.data;
};
