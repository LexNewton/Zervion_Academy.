import { Router, Request, Response } from 'express';
import { pool } from '../config/db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { sendResetPasswordEmail } from '../utils/emailService';

const router = Router();
const JWT_SECRET = process.env['JWT_SECRET'] || 'supersecret';

async function logActivity(userId: string | null, email: string | null, action: string, status: string, req: Request) {
  const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
  const ua = req.headers['user-agent'] || '';
  try {
    await pool.query(
      'INSERT INTO activity_logs (user_id, email, action, status, ip_address, user_agent) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, email, action, status, ip, ua]
    );
  } catch (e) {
    console.error('Error logging activity:', e);
  }
}

async function checkBruteForce(email: string): Promise<{blocked: boolean, message?: string, lockoutRemainingSeconds?: number}> {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const [users]: any = await pool.query('SELECT failed_attempts, lockout_until FROM users WHERE LOWER(email) = LOWER(?)', [normalizedEmail]);
    
    if (users.length > 0) {
      const user = users[0];
      if (user.lockout_until) {
        const lockoutTime = new Date(user.lockout_until).getTime();
        const now = Date.now();
        
        if (now < lockoutTime) {
          const remainingSeconds = Math.ceil((lockoutTime - now) / 1000);
          return { 
            blocked: true, 
            message: `Demasiados intentos fallidos. Tu acceso fue bloqueado por 3 minutos.`, 
            lockoutRemainingSeconds: remainingSeconds 
          };
        } else {
          // El tiempo de bloqueo ya pasó, reseteamos
          await pool.query('UPDATE users SET failed_attempts = 0, lockout_until = NULL WHERE LOWER(email) = LOWER(?)', [normalizedEmail]);
        }
      }
    }
  } catch (e) {
    console.error('Error checking brute force:', e);
  }
  return { blocked: false };
}

async function recordFailedAttempt(email: string): Promise<{remainingAttempts: number}> {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const [users]: any = await pool.query('SELECT failed_attempts FROM users WHERE LOWER(email) = LOWER(?)', [normalizedEmail]);
    
    if (users.length > 0) {
      const currentAttempts = parseInt(users[0].failed_attempts || '0', 10);
      const attempts = currentAttempts + 1;
      let lockoutUntil = null;
      
      const maxAttempts = 5;
      if (attempts >= maxAttempts) {
        lockoutUntil = new Date(Date.now() + 3 * 60000); // 3 minutos
      }
      
      console.log(`[AUTH] Registrando fallo para ${normalizedEmail}. Intentos previos: ${currentAttempts}, nuevos: ${attempts}`);
      
      await pool.query('UPDATE users SET failed_attempts = ?, lockout_until = ? WHERE LOWER(email) = LOWER(?)', [attempts, lockoutUntil, normalizedEmail]);
      
      const remaining = Math.max(0, maxAttempts - attempts);
      return { remainingAttempts: remaining };
    } else {
      console.log(`[AUTH] Intento fallido para email no registrado: ${normalizedEmail}`);
    }
  } catch (e: any) {
    console.error('❌ Error recording failed attempt:', e.message);
  }
  return { remainingAttempts: 4 }; // fallback (seguridad)
}

async function resetFailedAttempts(email: string) {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    await pool.query('UPDATE users SET failed_attempts = 0, lockout_until = NULL WHERE LOWER(email) = LOWER(?)', [normalizedEmail]);
  } catch (e) {
    console.error('Error resetting failed attempts:', e);
  }
}

// Registro de usuario
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { name: rawName, email: rawEmail, password } = req.body;

    if (!rawName || !rawEmail || !password) {
      res.status(400).json({ error: 'Todos los campos son requeridos' });
      return;
    }

    const email = rawEmail.trim().toLowerCase();
    const name = rawName.trim();

    // Verificar si el usuario ya existe (con LOWER para seguridad extra)
    const [existingUsers]: any = await pool.query('SELECT id FROM users WHERE LOWER(email) = LOWER(?)', [email]);
    if (existingUsers.length > 0) {
      await logActivity(null, email, 'register_failed', 'failed', req);
      res.status(409).json({ error: 'Este correo ya está registrado' });
      return;
    }

    // Hashear contraseña
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const id = randomUUID();

    // Insertar usuario
    await pool.query(
      'INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [id, name, email, passwordHash, 'student']
    );

    await logActivity(id, email, 'register_success', 'success', req);

    res.status(201).json({ message: 'Usuario registrado exitosamente', userId: id });
  } catch (error) {
    console.error('Error en registro:', error);
    await logActivity(null, req.body.email || null, 'register_failed', 'error', req);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Helper to get full user profile with enrollments
async function getFullUserProfile(userId: string) {
  const [userResult]: any = await pool.query(
    'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
    [userId]
  );

  if (userResult.length === 0) return null;
  const user = userResult[0];

  // Fetch enrollments - Use * to avoid crashing on missing columns during migration
  const [enrollments]: any = await pool.query(`
    SELECT e.*, e.course_id AS courseId, e.enrolled_at AS enrollmentDate
    FROM enrollments e
    WHERE e.user_id = ?
  `, [user.id]);

  for (const enrollment of enrollments) {
    // Parsear quiz_grades si existen
    if (enrollment.quiz_grades) {
        try {
            enrollment.quizGrades = typeof enrollment.quiz_grades === 'string' 
                ? JSON.parse(enrollment.quiz_grades) 
                : enrollment.quiz_grades;
        } catch (e) {
            enrollment.quizGrades = {};
        }
    } else {
        enrollment.quizGrades = {};
    }
    delete enrollment.quiz_grades;

    const [completed]: any = await pool.query(`
      SELECT lp.lesson_id
      FROM lesson_progress lp
      JOIN lessons l ON lp.lesson_id = l.id
      JOIN modules m ON l.module_id = m.id
      WHERE lp.user_id = ? AND m.course_id = ?
    `, [user.id, enrollment.courseId]);
    enrollment.completedLessons = completed.map((c: any) => c.lesson_id);
  }

  user.enrolledCourses = enrollments;
  return user;
}

// Inicio de sesión
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email: rawEmail, password } = req.body;

    if (!rawEmail || !password) {
      res.status(400).json({ error: 'Email y contraseña requeridos' });
      return;
    }

    const email = rawEmail.trim().toLowerCase();

    const bfStatus = await checkBruteForce(email);
    if (bfStatus.blocked) {
      await logActivity(null, email, 'login_blocked', 'blocked', req);
      const remaining = bfStatus.lockoutRemainingSeconds || 0;
      const mm = Math.floor(remaining / 60).toString().padStart(2, '0');
      const ss = (remaining % 60).toString().padStart(2, '0');
      res.status(429).json({ 
        error: `Cuenta bloqueada. Intenta nuevamente en ${mm}:${ss}.`,
        lockoutRemainingSeconds: remaining 
      });
      return;
    }

    // Buscar el usuario con email normalizado
    const [users]: any = await pool.query('SELECT * FROM users WHERE LOWER(email) = LOWER(?)', [email]);
    if (users.length === 0) {
      await logActivity(null, email, 'login_failed', 'failed', req);
      // Para seguridad, usamos el mismo mensaje de intentos restantes (simulado si no existe)
      res.status(401).json({ error: 'Credenciales inválidas. Te quedan 4 intentos.', remainingAttempts: 4 });
      return;
    }

    const userEntry = users[0];

    // Verificar contraseña
    const validPassword = await bcrypt.compare(password, userEntry.password_hash);
    if (!validPassword) {
      const { remainingAttempts } = await recordFailedAttempt(email);
      
      let errorMsg = 'Credenciales inválidas.';
      if (remainingAttempts > 0) {
        errorMsg += ` Te qued${remainingAttempts === 1 ? 'a' : 'an'} ${remainingAttempts} intento${remainingAttempts === 1 ? '' : 's'}.`;
      } else {
        errorMsg = 'Demasiados intentos fallidos. Tu acceso fue bloqueado por 3 minutos.';
      }

      await logActivity(userEntry.id, email, 'login_failed', 'failed', req);
      res.status(401).json({ 
        error: errorMsg,
        remainingAttempts 
      });
      return;
    }

    // Generar token
    const token = jwt.sign(
      { id: userEntry.id, email: userEntry.email, role: userEntry.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    await resetFailedAttempts(email);
    await logActivity(userEntry.id, email, 'login_success', 'success', req);

    const fullUser = await getFullUserProfile(userEntry.id);

    res.json({
      token,
      user: fullUser
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Obtener perfil del usuario actual
router.get('/me', async (req: Request, res: Response): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded: any = jwt.verify(token, JWT_SECRET);

    const fullUser = await getFullUserProfile(decoded.id);
    if (!fullUser) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    res.json(fullUser);
  } catch (error) {
    res.status(401).json({ error: 'Token inválido o expirado' });
  }
});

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

// List ALL users (Admin only)
router.get('/users', adminAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const [users]: any = await pool.query('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching users' });
  }
});

// List only ADMINS (Admin only)
router.get('/admins', adminAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const [admins]: any = await pool.query('SELECT id, name, email, role, created_at FROM users WHERE role IN ("admin", "superadmin") ORDER BY created_at DESC');
    res.json(admins);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching admins' });
  }
});

// Delete user (Admin only)
router.delete('/users/:id', adminAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    await pool.query('DELETE FROM users WHERE id = ?', [req.params['id']]);
    res.json({ message: 'Usuario eliminado' });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting user' });
  }
});

// Create user/admin (Admin only)
router.post('/users', adminAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email: rawEmail, password, role } = req.body;
    if (!name || !rawEmail || !password || !role) {
      res.status(400).json({ error: 'Faltan campos' });
      return;
    }
    const email = rawEmail.trim().toLowerCase();
    const [existing]: any = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      res.status(409).json({ error: 'Email ya registrado' });
      return;
    }
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const id = randomUUID();
    await pool.query(
      'INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [id, name, email, passwordHash, role]
    );
    res.status(201).json({ id, name, email, role });
  } catch (error) {
    res.status(500).json({ error: 'Error creating user' });
  }
});

// Update user (Admin only)
router.patch('/users/:id', adminAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, role, status } = req.body;
    const updates: string[] = [];
    const values: any[] = [];

    if (name) { updates.push('name = ?'); values.push(name); }
    if (email) { updates.push('email = ?'); values.push(email); }
    if (role) { updates.push('role = ?'); values.push(role); }
    if (status) { updates.push('status = ?'); values.push(status); }

    if (updates.length === 0) {
      res.status(400).json({ error: 'Nada que actualizar' });
      return;
    }

    values.push(req.params['id']);
    await pool.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values);
    res.json({ message: 'Usuario actualizado' });
  } catch (error) {
    res.status(500).json({ error: 'Error updating user' });
  }
});

// Solicitud de recuperación de contraseña
router.post('/forgot-password', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email: rawEmail } = req.body;
    if (!rawEmail) {
      res.status(400).json({ error: 'Email es requerido' });
      return;
    }

    const email = rawEmail.trim().toLowerCase();

    const [users]: any = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      // Por seguridad, no revelamos si el email existe o no
      res.json({ message: 'Si el correo está registrado, recibirás instrucciones pronto.' });
      return;
    }

    const token = randomUUID();
    const expiry = new Date(Date.now() + 3600000); // 1 hora

    await pool.query(
      'UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE email = ?',
      [token, expiry, email]
    );

    // Obtener nombre del usuario para el correo
    const [userData]: any = await pool.query('SELECT name FROM users WHERE email = ?', [email]);
    const userName = userData[0]?.name || 'Usuario';

    await logActivity(users[0].id, email, 'password_reset_request', 'pending', req);

    // Enviar email real
    const emailSent = await sendResetPasswordEmail(email, token, userName);

    if (!emailSent.success) {
      const isConfigError = emailSent.error?.includes('CONFIG_ERROR') || emailSent.error?.includes('SMTP');
      res.status(isConfigError ? 400 : 500).json({ 
        success: false, 
        message: isConfigError 
          ? 'El servicio de correo no está configurado en el servidor (Render). Por favor, contacta al administrador.' 
          : 'No se pudo enviar el correo de recuperación: ' + emailSent.error 
      });
      return;
    }

    const publicUrl = process.env['PUBLIC_URL'] || 'https://zervion-academy.onrender.com';
    console.log(`🔑 RESET TOKEN para ${email}: ${token}`);
    console.log(`🔗 URL: ${publicUrl}/reset-password?token=${token}`);

    res.json({ 
      message: 'Si el correo está registrado, recibirás instrucciones pronto.'
    });
  } catch (error) {
    console.error('Error en forgot-password:', error);
    res.status(500).json({ error: 'Error interno' });
  }
});

// Resetear contraseña con token
router.post('/reset-password', async (req: Request, res: Response): Promise<void> => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      res.status(400).json({ error: 'Token y nueva contraseña son requeridos' });
      return;
    }

    const [users]: any = await pool.query(
      'SELECT id FROM users WHERE reset_token = ? AND reset_token_expiry > NOW()',
      [token]
    );

    if (users.length === 0) {
      res.status(400).json({ error: 'Token inválido o expirado' });
      return;
    }

    const userId = users[0].id;
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await pool.query(
      'UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expiry = NULL, failed_attempts = 0, lockout_until = NULL WHERE id = ?',
      [passwordHash, userId]
    );

    const [userInfo]: any = await pool.query('SELECT email FROM users WHERE id = ?', [userId]);
    await logActivity(userId, userInfo[0]?.email || null, 'password_reset_success', 'success', req);

    res.json({ message: 'Contraseña actualizada correctamente' });
  } catch (error) {
    console.error('Error en reset-password:', error);
    res.status(500).json({ error: 'Error interno' });
  }
});

export default router;
