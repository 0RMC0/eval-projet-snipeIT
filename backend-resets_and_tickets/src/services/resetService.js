import { mysqlPool } from '../config/db.js';
import { clearAllTicketsData } from '../dao/ticketDao.js';

export const performDatabaseReset = async () => {
  // 1. Reset SQLite tickets
  await clearAllTicketsData();

  // 2. Reset Snipe-IT MySQL database
  let mysqlMessage = 'MySQL Snipe-IT reset skipped (no connection pool)';
  if (mysqlPool) {
    const connection = await mysqlPool.getConnection();
    try {
      await connection.query('SET FOREIGN_KEY_CHECKS = 0');
      
      const tablesToTruncate = [
        'assets',
        'models',
        'manufacturers',
        'categories',
        'departments',
        'companies',
        'locations',
        'status_labels',
        'action_logs'
      ];

      for (const table of tablesToTruncate) {
        try {
          await connection.query(`TRUNCATE TABLE ${table}`);
        } catch (tableError) {
          console.warn(`Could not truncate table ${table}:`, tableError.message);
        }
      }
      
      // Delete non-admin users
      try {
        await connection.query('DELETE FROM users WHERE id > 1');
        await connection.query('ALTER TABLE users AUTO_INCREMENT = 2');
      } catch (userError) {
        console.warn('Could not delete non-admin users:', userError.message);
      }
      
      await connection.query('SET FOREIGN_KEY_CHECKS = 1');
      mysqlMessage = 'MySQL Snipe-IT database reset successfully';
    } finally {
      connection.release();
    }
  }

  return {
    sqlite: 'SQLite database reset successfully',
    mysql: mysqlMessage
  };
};
