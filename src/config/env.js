require('dotenv').config({ quiet: true });

const REQUIRED = [
  'DB_HOST',
  'DB_PORT',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD',
  'HUB_API_KEY',
  'JWT_SECRET',
  'CORS_ORIGINS',
];

function parsePort(value, name) {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    return `${name} must be a valid TCP port (1-65535), got "${value}"`;
  }
  return port;
}

function loadConfig(env = process.env) {
  const errors = [];

  for (const key of REQUIRED) {
    if (!env[key] || env[key].trim() === '') {
      errors.push(`Missing required env key: ${key}`);
    }
  }

  const dbPort = parsePort(env.DB_PORT, 'DB_PORT');
  if (typeof dbPort === 'string') errors.push(dbPort);

  const rawPort = env.PORT ? parsePort(env.PORT, 'PORT') : 3001;
  if (typeof rawPort === 'string') errors.push(rawPort);

  const bcryptRounds = env.BCRYPT_ROUNDS ? Number(env.BCRYPT_ROUNDS) : 10;
  if (!Number.isInteger(bcryptRounds) || bcryptRounds < 4 || bcryptRounds > 31) {
    errors.push(`BCRYPT_ROUNDS must be an integer between 4 and 31, got "${env.BCRYPT_ROUNDS}"`);
  }

  const nodeEnv = (env.NODE_ENV || 'development').trim();
  if (nodeEnv === 'production' && env.JWT_SECRET && env.JWT_SECRET.length < 32) {
    errors.push('JWT_SECRET should be at least 32 characters in production');
  }

  const corsOrigins = (env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (corsOrigins.length === 0) {
    errors.push('CORS_ORIGINS must contain at least one origin');
  }

  if (errors.length > 0) {
    throw new Error(
      `Invalid configuration:\n- ${errors.join('\n- ')}\nCopy .env.example to .env and check your values.`
    );
  }

  return {
    nodeEnv,
    port: rawPort,
    hubApiKey: env.HUB_API_KEY.trim(),
    bcryptRounds,
    jwt: {
      secret: env.JWT_SECRET,
      expiresIn: (env.JWT_EXPIRES_IN || '1h').trim(),
    },
    corsOrigins,
    db: {
      host: env.DB_HOST.trim(),
      port: dbPort,
      name: env.DB_NAME.trim(),
      user: env.DB_USER.trim(),
      password: env.DB_PASSWORD,
    },
  };
}

module.exports = loadConfig();
module.exports.loadConfig = loadConfig;