import { createPool } from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

/**
 * DATABASE CONFIGURATION STRATEGY:
 * 1. Always prioritize process.env variables (provided by Render or .env file).
 * 2. If environment variables are missing AND we are not in production, 
 *    fallback to the provided Railway proxy credentials for local development.
 */

const isProduction = process.env['NODE_ENV'] === 'production';

// Railway Public Proxy Credentials (LOCAL ONLY FALLBACK)
const LOCAL_DEFAULTS = {
  host: 'trolley.proxy.rlwy.net',
  port: '22390',
  user: 'root',
  password: 'TlomVYHYABbhNxZtneGUBbsbXttQwTVt',
  database: 'railway'
};

const dbConfig = {
  host: process.env['DB_HOST'] || (!isProduction ? LOCAL_DEFAULTS.host : ''),
  port: parseInt(process.env['DB_PORT'] || (!isProduction ? LOCAL_DEFAULTS.port : '3306'), 10),
  user: process.env['DB_USER'] || (!isProduction ? LOCAL_DEFAULTS.user : ''),
  password: process.env['DB_PASSWORD'] || (!isProduction ? LOCAL_DEFAULTS.password : ''),
  database: process.env['DB_NAME'] || (!isProduction ? LOCAL_DEFAULTS.database : ''),
};

if (!dbConfig.host || !dbConfig.user || !dbConfig.database) {
  console.warn('⚠️ Advertencia: Faltan variables de entorno críticas de la base de datos.');
  console.log('Entorno detectado:', isProduction ? 'PRODUCCIÓN' : 'DESARROLLO');
}

export const pool = createPool({
  host: dbConfig.host,
  port: dbConfig.port,
  user: dbConfig.user,
  password: dbConfig.password,
  database: dbConfig.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 20000, // 20 segundos de timeout
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000
});

// Función para probar la conexión con SELECT 1
export async function testConnection() {
  try {
    const [rows]: any = await pool.query('SELECT 1 AS ok');
    if (rows && rows[0] && rows[0].ok === 1) {
      console.log('---------------------------------------------------------');
      console.log(`🚀 MySQL Railway conectado correctamente`);
      console.log(`📍 Host: ${dbConfig.host}`);
      console.log(`🔧 Modo: ${isProduction ? 'Producción (Render)' : 'Desarrollo (Local Proxy)'}`);
      console.log('---------------------------------------------------------');
    }
  } catch (error) {
    console.error('---------------------------------------------------------');
    console.error('❌ Error conectando a MySQL:');
    console.error(error);
    console.log(`📍 Intento fallido en: ${dbConfig.host}:${dbConfig.port}`);
    console.log('Verifica tus variables de entorno o la conexión de red.');
    console.error('---------------------------------------------------------');
  }
}
