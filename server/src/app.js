const express = require('express');
const cors = require('cors');
const incidentRoutes = require('./routes/incidents');
const { notFound, errorHandler } = require('./middleware/errors');

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '32kb' }));
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'cloudpulse-api' }));
app.use('/api/incidents', incidentRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
