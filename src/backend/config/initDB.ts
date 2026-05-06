import { pool } from './db';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';

export async function initDatabase() {
  try {
    // 1. Column Migrations (CRITICAL)
    console.log('🔍 Verificando columnas críticas...');

    const ensureColumn = async (tableName: string, columnName: string, columnDefinition: string) => {
      try {
        // Primero intentamos ver si existe
        const [columns]: any = await pool.query(
          'SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = ? AND COLUMN_NAME = ? AND TABLE_SCHEMA = DATABASE()',
          [tableName, columnName]
        );
        
        if (columns.length === 0) {
          console.log(`➕ Añadiendo columna ${columnName} a la tabla ${tableName}...`);
          await pool.query(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDefinition}`);
          console.log(`✅ Columna ${columnName} añadida con éxito.`);
        } else {
          console.log(`✔ La columna ${columnName} ya existe en ${tableName}.`);
        }
      } catch (error: any) {
        console.error(`❌ Error asegurando columna ${columnName} en ${tableName}:`, error.message);
        // Segundo intento: Probamos el ALTER directamente por si INFORMATION_SCHEMA falla
        try {
          if (!error.message.includes('Duplicate column name')) {
             await pool.query(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDefinition}`);
             console.log(`✅ Columna ${columnName} añadida tras segundo intento.`);
          }
        } catch (e2: any) {
          if (!e2.message.includes('Duplicate column name')) {
            console.error(`❌ Fallo definitivo añadiendo ${columnName}:`, e2.message);
          }
        }
      }
    };

    // Migrate Users
    await ensureColumn('users', 'failed_attempts', 'INT DEFAULT 0');
    await ensureColumn('users', 'lockout_until', 'DATETIME NULL');
    await ensureColumn('users', 'reset_token', 'VARCHAR(255) NULL');
    await ensureColumn('users', 'reset_token_expiry', 'DATETIME NULL');

    // Migrate Enrollments
    await ensureColumn('enrollments', 'grade', 'INT DEFAULT 0');
    await ensureColumn('enrollments', 'quiz_grades', 'JSON NULL');

    // 2. Base Schema (CREATE TABLE IF NOT EXISTS)
    const schemaPath = path.join(import.meta.dirname, '../database/schema.sql');
    if (!fs.existsSync(schemaPath)) {
      console.log('No se encontro schema.sql, omitiendo inicializacion automatica.');
      return;
    }

    const schemaContent = fs.readFileSync(schemaPath, 'utf8');
    // Simple split by ; for commands (ignoring potential semicolons inside strings)
    const queries = schemaContent
      .split(';')
      .map((q) => q.trim())
      .filter((q) => q.length > 0);

    for (const query of queries) {
      if (!query.toUpperCase().startsWith('--')) {
        try {
          await pool.query(query);
        } catch (e: any) {
          console.error(`Error ejecutando query:\n${query}\nError:`, e.message);
        }
      }
    }

    // Asegurar que el usuario administrador existe
    const adminEmail = 'admin@zervion.com';
    const adminPassword = 'Admin12345';
    const [existingAdmin]: any = await pool.query('SELECT id FROM users WHERE email = ?', [adminEmail]);

    if (existingAdmin.length === 0) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(adminPassword, salt);
      const id = randomUUID();
      
      await pool.query(
        'INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
        [id, 'Administrador Principal', adminEmail, hashedPassword, 'admin']
      );
      console.log(`✅ Usuario administrador creado: ${adminEmail}`);
    } else {
      // Opcional: Asegurar que el password sea el correcto (Admin12345) por si fue cambiado/corrupto
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(adminPassword, salt);
      await pool.query(
        'UPDATE users SET password_hash = ?, role = "admin" WHERE email = ?',
        [hashedPassword, adminEmail]
      );
      console.log(`✅ Usuario administrador verificado/actualizado: ${adminEmail}`);
    }

    console.log('✅ Base de datos inicializada correctamente (auto-setup).');
  } catch (error) {
    console.error('❌ Error general inicializando DB:', error);
  }
}
