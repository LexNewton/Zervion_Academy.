import { Router, Request, Response } from 'express';
import { pool } from '../config/db';

const router = Router();

// GET all courses
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const [rows] = await pool.query('SELECT * FROM courses');
    
    // We will progressively augment this to include modules and lessons
    // For now returning simple courses
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
});

export default router;
