const parseOrigins = (value) => {
  if (!value) return [];

  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
    .map((origin) => {
      // अगर .env में RegExp/Wildcard लिखा हो (जैसे /https:\/\/.*\.vercel\.app/)
      if (origin.startsWith('/') && origin.endsWith('/')) {
        return new RegExp(origin.slice(1, -1));
      }
      return origin;
    });
};

const nodeEnv = process.env.NODE_ENV ?? 'development';
const configuredOrigins = parseOrigins(process.env.CORS_ORIGINS);

const developmentOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
];

const allowedOrigins =
  nodeEnv === 'development'
    ? [...new Set([...developmentOrigins, ...configuredOrigins])]
    : configuredOrigins;

// Fail-fast: अगर production में CORS_ORIGINS न हो तो ऐप शुरू ही न हो
if (nodeEnv === 'production' && allowedOrigins.length === 0) {
  throw new Error('FATAL: CORS_ORIGINS must be explicitly configured in production environment.');
}

export const corsOptions = {
  origin: (origin, callback) => {
    // Non-browser requests (cURL, Postman, Server-to-Server, Health Check)
    if (!origin) {
      return callback(null, true);
    }

    // Exact string matching या Regex matching
    const isAllowed = allowedOrigins.some((allowed) => {
      if (allowed instanceof RegExp) {
        return allowed.test(origin);
      }
      return allowed === origin;
    });

    if (isAllowed) {
      return callback(null, true);
    }

    // ❌ Error throw नहीं करना है, सिर्फ शांत तरीके से reject (false) करना है
    return callback(null, false);
  },

  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  exposedHeaders: ['X-Request-ID'],
  optionsSuccessStatus: 204,
};