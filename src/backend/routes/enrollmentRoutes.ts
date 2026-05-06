import { Router, Request, Response } from 'express';
import { pool } from '../config/db';
import jwt from 'jsonwebtoken';

const router = Router();
const JWT_SECRET = process.env['JWT_SECRET'] || 'supersecret';

// Admin Middleware check
const adminAuth = async (req: Request, res: Response, next: any): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      res.status(401).json({ error: 'No token' });
      return;
    }
    const token = authHeader.split(' ')[1];
    const decoded: any = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'admin' && decoded.role !== 'superadmin') {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    (req as any).user = decoded;
    next();
  } catch (e) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Simple auth check for students
const auth = async (req: Request, res: Response, next: any): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      res.status(401).json({ error: 'No token' });
      return;
    }
    const token = authHeader.split(' ')[1];
    const decoded: any = jwt.verify(token, JWT_SECRET);
    (req as any).user = decoded;
    next();
  } catch (e) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Toggle lesson completion
router.post('/toggle-lesson', auth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { lessonId, courseId, completed } = req.body;
    const userId = (req as any).user.id;
    const progressId = userId + '_' + lessonId;

    if (completed) {
      await pool.query(
        'INSERT IGNORE INTO lesson_progress (id, user_id, lesson_id, completed) VALUES (?, ?, ?, true)',
        [progressId, userId, lessonId]
      );
    } else {
      await pool.query('DELETE FROM lesson_progress WHERE id = ?', [progressId]);
    }

    // Recalcular el progreso general del curso
    const [totalLessons]: any = await pool.query(`
      SELECT COUNT(*) as count FROM lessons l
      JOIN modules m ON l.module_id = m.id
      WHERE m.course_id = ?
    `, [courseId]);

    const [completedLessons]: any = await pool.query(`
      SELECT COUNT(*) as count FROM lesson_progress lp
      JOIN lessons l ON lp.lesson_id = l.id
      JOIN modules m ON l.module_id = m.id
      WHERE lp.user_id = ? AND m.course_id = ?
    `, [userId, courseId]);

    const total = totalLessons[0].count;
    const done = completedLessons[0].count;
    const overallProgress = total > 0 ? Math.round((done / total) * 100) : 0;

    await pool.query(
      'UPDATE enrollments SET progress = ? WHERE user_id = ? AND course_id = ?',
      [overallProgress, userId, courseId]
    );

    res.json({ message: 'Lesson status updated', progress: overallProgress });
  } catch (error) {
    console.error('Error toggling lesson:', error);
    res.status(500).json({ error: 'Error updating lesson status' });
  }
});

// GET my enrollments
router.get('/my', auth, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user.id;
    const [enrollments]: any = await pool.query(`
      SELECT 
        e.*,
        c.title AS course_title,
        c.duration AS course_duration
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      WHERE e.user_id = ?
    `, [userId]);
    res.json(enrollments);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching your enrollments' });
  }
});

// Enroll in a course
router.post('/enroll', auth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { courseId } = req.body;
    const userId = (req as any).user.id;
    const id = (req as any).user.id + '_' + courseId; // Deterministic ID for uniqueness

    await pool.query(
      'INSERT IGNORE INTO enrollments (id, user_id, course_id, progress, grade) VALUES (?, ?, ?, 0, 0)',
      [id, userId, courseId]
    );

    res.status(201).json({ message: 'Enrolled successfully', enrollmentId: id });
  } catch (error) {
    console.error('Enrollment error:', error);
    res.status(500).json({ error: 'Error enrolling in course' });
  }
});

// Update progress (Student)
router.post('/update-progress', auth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { courseId, progress, grade, quizGrades } = req.body;
    const userId = (req as any).user.id;
    
    // Si quizGrades viene como objeto, lo stringificamos para JSON
    const gradesJson = quizGrades ? JSON.stringify(quizGrades) : null;

    await pool.query(
      'UPDATE enrollments SET progress = ?, grade = ?, quiz_grades = ? WHERE user_id = ? AND course_id = ?',
      [progress, grade, gradesJson, userId, courseId]
    );

    res.json({ message: 'Progress updated' });
  } catch (error) {
    console.error('Error updating progress:', error);
    res.status(500).json({ error: 'Error updating progress' });
  }
});

// Emisión de certificado (cuando se aprueba el curso)
router.post('/claim-certificate', auth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { courseId } = req.body;
    const userId = (req as any).user.id;

    // Verificar si ya tiene el certificado
    const [existing]: any = await pool.query(
      'SELECT id FROM certificates WHERE user_id = ? AND course_id = ?',
      [userId, courseId]
    );

    if (existing.length > 0) {
      res.json({ success: true, message: 'Certificado ya emitido', id: existing[0].id });
      return;
    }

    // Verificar requisitos (100% progreso y grade >= 70)
    const [enrollment]: any = await pool.query(
      'SELECT progress, grade FROM enrollments WHERE user_id = ? AND course_id = ?',
      [userId, courseId]
    );

    if (enrollment.length === 0 || enrollment[0].progress < 100 || (enrollment[0].grade || 0) < 70) {
      res.status(400).json({ success: false, message: 'Requisitos no cumplidos para obtener el certificado (Progreso 100% y Nota >= 70)' });
      return;
    }

    // Emitir certificado
    const certId = userId + '_' + courseId; // Unico y deterministico
    await pool.query(
      'INSERT INTO certificates (id, user_id, course_id) VALUES (?, ?, ?)',
      [certId, userId, courseId]
    );

    res.status(201).json({ success: true, message: 'Certificado emitido con éxito', id: certId });
  } catch (error) {
    console.error('Error claiming certificate:', error);
    res.status(500).json({ success: false, message: 'Error al emitir certificado' });
  }
});

// GET all enrollments (Admin only)
router.get('/', adminAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const [enrollments]: any = await pool.query(`
      SELECT 
        e.id,
        e.user_id,
        u.name AS user_name,
        u.email AS user_email,
        u.role AS user_role,
        e.course_id,
        c.title AS course_title,
        e.progress,
        e.enrolled_at,
        e.last_accessed
      FROM enrollments e
      JOIN users u ON e.user_id = u.id
      JOIN courses c ON e.course_id = c.id
      ORDER BY e.enrolled_at DESC
    `);
    res.json(enrollments);
  } catch (error) {
    console.error('Error fetching enrollments:', error);
    res.status(500).json({ error: 'Error fetching enrollments' });
  }
});

// Update enrollment progress (Admin only or user specific - keeping it simple for admin)
router.patch('/:id/progress', adminAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { progress } = req.body;
    await pool.query('UPDATE enrollments SET progress = ? WHERE id = ?', [progress, req.params['id']]);
    res.json({ message: 'Progress updated' });
  } catch (error) {
    res.status(500).json({ error: 'Error updating progress' });
  }
});

// Delete enrollment (Admin only)
router.delete('/:id', adminAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    await pool.query('DELETE FROM enrollments WHERE id = ?', [req.params['id']]);
    res.json({ message: 'Enrollment removed' });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting enrollment' });
  }
});

export default router;
