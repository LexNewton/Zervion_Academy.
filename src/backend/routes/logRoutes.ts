import { Router, Request, Response } from 'express';
import { pool } from '../config/db';
import jwt from 'jsonwebtoken';

const router = Router();
const JWT_SECRET = process.env['JWT_SECRET'] || 'supersecret';

// Middleware to check admin role
const authMiddleware = (req: Request, res: Response, next: Function) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded: any = jwt.verify(token, JWT_SECRET);
    
    if (decoded.role !== 'admin' && decoded.role !== 'superadmin') {
      res.status(403).json({ error: 'Acceso denegado' });
      return;
    }

    next();
  } catch (error) {
    res.status(401).json({ error: 'Token inválido o expirado' });
  }
};

// GET /api/logs - Fetch all activity logs (Admin)
router.get('/', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const [logs]: any = await pool.query(`
      SELECT l.*, u.name as user_name, u.role as user_role
      FROM activity_logs l 
      LEFT JOIN users u ON l.user_id = u.id 
      ORDER BY l.timestamp DESC 
      LIMIT 500
    `);
    res.json(logs);
  } catch (error) {
    console.error('Error fetching logs:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

export default router;
