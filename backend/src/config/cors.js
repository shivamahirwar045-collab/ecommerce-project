import { env } from './env.js';

const allowedOrigins = env.FRONTEND_URL.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

/**
 * CORS configuration restricting access to configured frontend origins
 * while allowing cookies/Authorization headers for JWT & refresh flows.
 */
export const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser requests (curl, server-to-server, Supertest) with no Origin header
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    const corsError = new Error(`Origin ${origin} is not allowed by CORS policy`);
    corsError.statusCode = 403;
    return callback(corsError);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key', 'x-guest-session'],
  exposedHeaders: ['Content-Disposition'],
  maxAge: 86400,
};

export default corsOptions;
