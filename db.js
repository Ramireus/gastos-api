const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/gastosapp';

/**
 * Conecta a MongoDB Atlas o local.
 * Usa la URI del archivo .env
 */
const conectar = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log(`✅ MongoDB conectado`);
  } catch (error) {
    console.error('❌ Error MongoDB:', error.message);
    process.exit(1);
  }
};

const desconectar = async () => {
  await mongoose.connection.close();
};

module.exports = { conectar, desconectar };
