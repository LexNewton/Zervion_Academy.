import { Router, Request, Response } from 'express';
import { pool } from '../config/db';

const router = Router();

/**
 * GET /verify/:id
 * Verifica la validez de un certificado
 * Accesible públicamente para validar certificados
 */
router.get('/verify/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const certId = req.params['id'];

    if (!certId) {
       res.status(400).json({ success: false, message: 'ID de certificado requerido' });
       return;
    }

    // Buscamos el certificado y unimos con usuario, curso y enrollment
    // para obtener progreso y nota
    const [results]: any = await pool.query(`
      SELECT 
        c.id AS certificate_id,
        u.name AS student_name,
        co.title AS course_name,
        e.*,
        c.issued_at AS date
      FROM certificates c
      JOIN users u ON c.user_id = u.id
      JOIN courses co ON c.course_id = co.id
      LEFT JOIN enrollments e ON e.user_id = u.id AND e.course_id = co.id
      WHERE c.id = ?
    `, [certId]);

    if (results.length === 0) {
      res.status(404).json({ 
        success: false, 
        message: 'Certificado no encontrado o no válido.' 
      });
      return;
    }

    const certificate = results[0];
    res.json({
      success: true,
      data: {
        id: certificate.certificate_id,
        student: certificate.student_name,
        course: certificate.course_name,
        progress: certificate.progress || 100, // Si tiene certificado se asume 100% pero traemos el real
        grade: certificate.grade || 0,
        date: certificate.date
      }
    });

  } catch (error) {
    console.error('Error verificando certificado:', error);
    res.status(500).json({ success: false, message: 'Error interno del servidor' });
  }
});

export default router;
