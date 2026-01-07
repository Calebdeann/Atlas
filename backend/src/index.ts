import express, { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { Config } from './config';
import routes from './routes';

const app = express();

// Trust proxy (required for Railway/reverse proxy deployments)
// This allows express-rate-limit to correctly identify users via X-Forwarded-For
app.set('trust proxy', 1);

// Soft rate limiting - 100 requests per minute per IP
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per window
  message: { error: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging in development
if (Config.server.nodeEnv === 'development') {
  app.use((req, res, next) => {
    // Skip logging for noisy/frequent endpoints
    if (req.path.startsWith('/analytics') || req.path === '/user/onboarding/anonymous') {
      return next();
    }
    console.log(`${req.method} ${req.path}`, {
      headers: req.headers.authorization ? 'Auth present' : 'No auth',
      body: req.body,
    });
    next();
  });
}

// Mount all routes
app.use('/', routes);

// Global error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: Config.server.nodeEnv === 'development' ? err.message : 'Something went wrong',
  });
});

// Start server
const PORT = Config.server.port;
const HOST = Config.server.host;

app.listen(PORT, HOST, () => {
  console.log(`✅ Smokeless API server running on http://${HOST}:${PORT}`);
  console.log(`📝 Environment: ${Config.server.nodeEnv}`);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});
