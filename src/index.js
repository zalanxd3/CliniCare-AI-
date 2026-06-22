const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/v1/auth', require('./api/routes/auth'));
app.use('/api/v1/clinics', require('./api/routes/clinics'));
app.use('/api/v1/voice-agent', require('./api/routes/voice-agent'));
app.use('/api/v1/appointments', require('./api/routes/appointments'));
app.use('/api/v1/insurance', require('./api/routes/insurance'));
app.use('/api/v1/analytics', require('./api/routes/analytics'));
app.use('/api/v1/patients', require('./api/routes/patients'));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`CliniCare AI running on port ${PORT}`);
});

module.exports = app;
