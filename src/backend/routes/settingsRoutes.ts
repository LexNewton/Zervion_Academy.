import { Router, Request, Response } from 'express';
import { pool } from '../config/db';
import jwt from 'jsonwebtoken';

const router = Router();
const JWT_SECRET = process.env['JWT_SECRET'] || 'supersecret';

// Helper to check admin
const authMiddleware = (req: Request, res: Response, next: Function) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded: any = jwt.verify(token, JWT_SECRET);
    
    // Asignar user al request (si necesitas usarlo en el controlador)
    (req as any).user = decoded;
    
    if (decoded.role !== 'admin') {
      res.status(403).json({ error: 'Acceso denegado. Se requiere rol de administrador' });
      return;
    }

    next();
  } catch (error) {
    res.status(401).json({ error: 'Token inválido o expirado' });
  }
};

// GET /api/settings - Público, devuelve settings que necesitamos (redes sociales, etc)
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const [settings]: any = await pool.query('SELECT setting_key, setting_value FROM settings');
    
    const settingsObject: Record<string, string> = {};
    for (const setting of settings) {
      settingsObject[setting.setting_key] = setting.setting_value;
    }
    
    res.json(settingsObject);
  } catch (error) {
    console.error('Error al obtener configuraciones:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// POST /api/settings - Protegido (Admin)
router.post('/', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const settingsToUpdate = req.body;
    
    // Esperamos un objeto con las claves a actualizar
    // ej: { social_facebook: 'https...', social_instagram: '...' }
    
    if (typeof settingsToUpdate !== 'object' || settingsToUpdate === null) {
      res.status(400).json({ error: 'Formato inválido. Se espera un objeto clave-valor' });
      return;
    }

    const keys = Object.keys(settingsToUpdate);
    
    // Si no hay nada que actualizar
    if (keys.length === 0) {
      res.json({ message: 'No hay configuraciones para actualizar' });
      return;
    }

    // Iniciar transacción
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      
      for (const key of keys) {
        const value = settingsToUpdate[key];
        // Insertamos o actualizamos
        await connection.query(
          'INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?',
          [key, value, value]
        );
      }
      
      await connection.commit();
      res.json({ message: 'Configuraciones actualizadas exitosamente' });
    } catch (txError) {
      await connection.rollback();
      throw txError;
    } finally {
      connection.release();
    }
    
  } catch (error) {
    console.error('Error al actualizar configuraciones:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

export default router;
