const sql = require('mssql');

const toBool = (value, defaultValue = false) => {
  if (value === undefined || value === null || value === '') return defaultValue;
  return String(value).toLowerCase() === 'true';
};

const buildConfig = () => {
  const config = {
    server: process.env.DB_SERVER || 'localhost',
    database: process.env.DB_NAME || 'RehabDB',
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || '',
    port: Number(process.env.DB_PORT) || 1433,
    options: {
      encrypt: toBool(process.env.DB_ENCRYPT, false),
      trustServerCertificate: toBool(process.env.DB_TRUST_SERVER_CERT, true),
      enableArithAbort: true,
    },
    pool: {
      max: 10,
      min: 0,
      idleTimeoutMillis: 30000,
    },
  };

  if (process.env.DB_INSTANCE) {
    config.options.instanceName = process.env.DB_INSTANCE;
    delete config.port;
  }

  return config;
};

let poolPromise;

const getPool = () => {
  if (!poolPromise) {
    const config = buildConfig();
    poolPromise = new sql.ConnectionPool(config)
      .connect()
      .then((pool) => {
        console.log(`[db] Connected to SQL Server: ${config.server}\\${config.options.instanceName || ''} / ${config.database}`);
        return pool;
      })
      .catch((err) => {
        poolPromise = undefined;
        console.error('[db] Connection failed:', err.message);
        throw err;
      });
  }
  return poolPromise;
};

module.exports = {
  sql,
  getPool,
};
