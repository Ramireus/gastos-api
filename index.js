require('dotenv').config();
const app = require('./app');
const db  = require('./config/db');

const PORT = process.env.PORT || 3000;

db.conectar().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🚀 Gastos API en http://localhost:${PORT}`);
    console.log(`📋 Docs: http://localhost:${PORT}/api/docs`);
    console.log(`❤️  Health: http://localhost:${PORT}/health\n`);
  });
});
