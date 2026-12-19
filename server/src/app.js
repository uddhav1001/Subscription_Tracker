const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const subscriptionRoutes = require('./routes/subscriptionRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/subscriptions', subscriptionRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
