const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const { isMock } = require('./services/ai');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors());
app.use(express.json({ limit: '15mb' })); // scan photos come as base64 JSON from phones
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

app.use('/product-images', express.static(path.join(__dirname, '..', 'public', 'product-images'), { maxAge: '30d' }));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads'), { maxAge: '7d' }));

app.get('/api/health', (req, res) => res.json({ ok: true, ai: isMock ? 'mock' : 'openai' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/me', require('./routes/me'));
app.use('/api/products', require('./routes/products'));
app.use('/api/scan', require('./routes/scan'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
