const serviceService = require('../services/service.service');

const getServices = async (req, res, next) => {
  try {
    const data = await serviceService.listServicesWithPrices();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getServiceProvinces = async (req, res, next) => {
  try {
    const serviceId = Number(req.params.id);
    if (!Number.isInteger(serviceId) || serviceId <= 0) {
      return res.status(400).json({ success: false, message: 'service_id không hợp lệ' });
    }
    const data = await serviceService.listProvincesForService(serviceId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getServices,
  getServiceProvinces,
};
