const { getPool, sql } = require('../config/db');

const listActiveServices = async () => {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT
      s.service_id,
      s.name,
      s.description,
      s.default_sessions,
      s.duration_minutes
    FROM Services s
    WHERE s.is_active = 1
    ORDER BY s.service_id ASC;
  `);
  return result.recordset;
};

const listProvincesForService = async (serviceId) => {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('service_id', sql.Int, serviceId)
    .query(`
      SELECT province, price_per_session
      FROM ServicePrices
      WHERE service_id = @service_id
      ORDER BY province ASC;
    `);
  return result.recordset;
};

const listServicesWithPrices = async () => {
  const services = await listActiveServices();
  const pool = await getPool();
  const priceResult = await pool.request().query(`
    SELECT service_id, province, price_per_session
    FROM ServicePrices
    ORDER BY service_id ASC, province ASC;
  `);

  const pricesByService = new Map();
  for (const row of priceResult.recordset) {
    if (!pricesByService.has(row.service_id)) {
      pricesByService.set(row.service_id, []);
    }
    pricesByService.get(row.service_id).push({
      province: row.province,
      price_per_session: Number(row.price_per_session),
    });
  }

  return services.map((s) => {
    const prices = pricesByService.get(s.service_id) || [];
    const minPrice = prices.length
      ? Math.min(...prices.map((p) => p.price_per_session))
      : null;
    return {
      ...s,
      prices,
      min_price_per_session: minPrice,
    };
  });
};

module.exports = {
  listActiveServices,
  listServicesWithPrices,
  listProvincesForService,
};
