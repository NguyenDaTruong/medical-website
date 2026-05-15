import api from './api';

export const fetchServices = async () => {
  const res = await api.get('/services');
  return res.data?.data || [];
};

export const fetchServiceProvinces = async (serviceId) => {
  const res = await api.get(`/services/${serviceId}/provinces`);
  return res.data?.data || [];
};
