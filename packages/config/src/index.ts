export const API_PREFIX = '/api/v1';

export const JWT_ACCESS_EXPIRES = '15m';
export const JWT_REFRESH_EXPIRES_DAYS = 7;

export const PAGINATION_DEFAULT_LIMIT = 20;
export const PAGINATION_MAX_LIMIT = 100;

export const BCRYPT_ROUNDS = 12;

export const DEFAULT_CURRENCY = 'USD';
export const DEFAULT_TIMEZONE = 'UTC';

export const SUPPORTED_CURRENCIES = [
  'USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY', 'INR', 'BRL',
] as const;
