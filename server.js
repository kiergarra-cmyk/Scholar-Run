
const env = require('./config/env');
const app = require('./app');

const PORT = process.env.PORT || env.port;

app.listen(PORT, '0.0.0.0', (error) => {
  if (error) {
    console.error('Server error:', error);
    process.exit(1);
  }

  console.log(`Scholar-Run API running on port ${PORT}`);
});
