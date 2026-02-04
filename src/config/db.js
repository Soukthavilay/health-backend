import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const host = process.env.DB_HOST || 'localhost';

const port = process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306;
if (process.env.DB_PORT && Number.isNaN(port)) {
  throw new Error(`Invalid DB_PORT: ${process.env.DB_PORT}`);
}

const user = process.env.DB_USER || 'root';
const password = process.env.DB_PASSWORD || '';
const database = process.env.DB_NAME || 'smart_health';

let socketPath = process.env.DB_SOCKET_PATH;
if (socketPath && ((socketPath.startsWith('"') && socketPath.endsWith('"')) || (socketPath.startsWith("'") && socketPath.endsWith("'")))) {
  socketPath = socketPath.slice(1, -1);
}

const poolConfig = {
  host,
  port,
  user,
  password,
  database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
};

if (socketPath) {
  poolConfig.socketPath = socketPath;
}

const pool = mysql.createPool(poolConfig);

export async function testConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
  } finally {
    connection.release();
  }
}

export default pool;
