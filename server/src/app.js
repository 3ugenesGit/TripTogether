import express from 'express';
import session from 'express-session';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js';
import tripRoutes from './routes/tripRoutes.js';
import placeRoutes from './routes/placeRoutes.js';

const app = express();

// Security and origin checks
app.use(helmet());
app.use(cors({
  origin: process.env.APP_ORIGIN,
  credentials: true,
}));

// Cap JSON requests at 100 KB
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// Server-side session with opaque token
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  name: 'trip_session',
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 1000 * 60 * 60 * 24 // 24 hours
  }
}));

// Base API Router
const apiRouter = express.Router();

// Health check without secrets
apiRouter.get('/health', (req, res) => {
  res.status(200).json({ data: { status: 'ok', timestamp: new Date().toISOString() }, meta: {} });
});

// Future routes will be mounted here
apiRouter.use('/auth', authRoutes);
apiRouter.use('/trips', tripRoutes);
apiRouter.use('/places', placeRoutes);

// Mount all routes under /api
app.use('/api', apiRouter);

// Centralized Error Handler
app.use((err, req, res, next) => {
  const statusCode = err.status || 500;
  // Never expose hashes or full financial notes in logs
  console.error(`[${req.id || 'NO_ID'}] Error:`, err.message);
  
  res.status(statusCode).json({
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: err.message || 'An unexpected error occurred',
      fieldErrors: err.fieldErrors || [],
      requestId: req.id || 'unknown'
    }
  });
});

export default app;