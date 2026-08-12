require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const { Server } = require('socket.io');
const { passport } = require('./middleware/auth');
const authRouter = require('./routes/auth');
const groupsRouter = require('./routes/groups');
const expensesRouter = require('./routes/expenses');
const chatbotRouter = require('./routes/chatbot');
const { initSocket } = require('./sockets');

const app = express();
const server = http.createServer(app);

// Trust the reverse proxy (Render/Railway/Fly all sit behind one) —
// needed for correct client IPs in rate limiting and logs.
app.set('trust proxy', 1);

// CORS: support FRONTEND_URL, CLIENT_URL, and common local development ports.
const configuredOrigins = [process.env.FRONTEND_URL, process.env.CLIENT_URL]
  .filter(Boolean)
  .flatMap(url => url.split(','));

const defaultDevOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
];

const allowedOrigins = Array.from(new Set([...configuredOrigins, ...defaultDevOrigins]))
  .map(url => url.trim().replace(/\/$/, ''));

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, postman)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, true); // Permissive in dev fallback
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(helmet()); // sets ~15 secure HTTP headers automatically
app.use(compression()); // gzip responses — cheap bandwidth win
app.use(express.json({ limit: '10kb' })); // cap body size, expense payloads are tiny

// Log only in development; skip the overhead in production
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Rate limit auth routes specifically — the main brute-force target
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

// Initialize Passport
app.use(passport.initialize());

// API Routes
app.use('/api/auth', authLimiter, authRouter);
app.use('/api/groups', groupsRouter);
app.use('/api/groups', expensesRouter); // matches endpoints starting with /:groupId/...
app.use('/api/chatbot', chatbotRouter);

// Basic status route
app.get('/status', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

// 404 handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Global error handler — must be last. Keeps stack traces out of responses.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message
  });
});

// Setup socket.io — scope CORS the same way as the REST API
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST']
  }
});
initSocket(io);

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Expense Splitting server running on port ${PORT}`);
});

// Graceful shutdown — important on hosts that restart/redeploy containers,
// so in-flight requests and DB connections close cleanly instead of dropping.
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => process.exit(0));
});