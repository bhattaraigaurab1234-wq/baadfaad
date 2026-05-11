require('dotenv').config();
const app = require('./src/app');

const PORT = process.env.PORT || 8080;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Baadfaad API running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
  console.log(`Health: http://localhost:${PORT}/api/health`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} in use. Kill it and retry.`);
  } else {
    console.error(err);
  }
  process.exit(1);
});
 setInterval(() => {
  require('https').get('https://baadfaad.onrender.com/api/health', () => {})
}, 14 * 60 * 1000)