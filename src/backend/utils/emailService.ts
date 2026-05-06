import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

/**
 * EMAIL SERVICE CONFIGURATION
 * Uses lazy initialization to prevent crashes if credentials are missing at startup
 */

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter {
  if (transporter) return transporter;

  const host = process.env['SMTP_HOST'];
  const port = process.env['SMTP_PORT'];
  const user = process.env['SMTP_USER'];
  const pass = process.env['SMTP_PASS'];

  if (!user || !pass) {
    throw new Error('CONFIG_ERROR: SMTP_USER o SMTP_PASS no están definidos en las variables de entorno.');
  }

  console.log(`📧 Configurando transporter SMTP: ${host}:${port} (Usuario: ${user})`);

  transporter = nodemailer.createTransport({
    host: host || 'smtp.gmail.com',
    port: parseInt(port || '587', 10),
    secure: process.env['SMTP_SECURE'] === 'true',
    auth: {
      user: user,
      pass: pass,
    },
    tls: {
      rejectUnauthorized: false
    }
  });

  return transporter;
}

/**
 * Verify transporter
 */
export async function verifyTransporter() {
  try {
    const transport = getTransporter();
    await transport.verify();
    console.log('✅ SMTP Transporter listo para enviar correos');
    return true;
  } catch (error: any) {
    console.error('❌ Error configurando SMTP transporter:', error.message);
    return false;
  }
}

/**
 * Send Password Reset Email
 */
export async function sendResetPasswordEmail(email: string, token: string, name: string) {
  try {
    const transport = getTransporter();
    const publicUrl = process.env['PUBLIC_URL'] || 'https://zervion-academy.onrender.com';
    const resetUrl = `${publicUrl}/reset-password?token=${token}`;

    const mailOptions = {
      from: `"Zervion Academy" <${process.env['SMTP_FROM'] || process.env['SMTP_USER']}>`,
      to: email,
      subject: 'Recuperación de contraseña - Zervion Academy',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
          <h2 style="color: #7c3aed;">Recuperación de contraseña</h2>
          <p>Hola, <strong>${name}</strong>.</p>
          <p>Has solicitado restablecer tu contraseña en <strong>Zervion Academy</strong>. Haz clic en el siguiente botón para continuar:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;"> Restablecer contraseña </a>
          </div>
          <p>Este enlace expirará en 1 hora por seguridad.</p>
          <p>Si no solicitaste este cambio, puedes ignorar este correo.</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;">
          <p style="font-size: 12px; color: #999;">Zervion Academy - Plataforma de Educación Online</p>
        </div>
      `,
    };

    const info = await transport.sendMail(mailOptions);
    console.log(`📧 Correo de reset enviado a ${email}. ID: ${info.messageId}`);
    return { success: true };
  } catch (error: any) {
    console.error(`❌ Error enviando correo a ${email}:`, error.message);
    return { success: false, error: error.message };
  }
}
