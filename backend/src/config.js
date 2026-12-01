export const PORT = Number(process.env.PORT) || 8000;
export const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
export const JWT_EXPIRES_IN = '1d';
export const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:4200';
