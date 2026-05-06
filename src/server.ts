import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import {join} from 'node:path';
import cors from 'cors';
import { testConnection } from './backend/config/db';
import { initDatabase } from './backend/config/initDB';
import authRoutes from './backend/routes/authRoutes';
import courseRoutes from './backend/routes/courseRoutes';
import settingsRoutes from './backend/routes/settingsRoutes';
import logRoutes from './backend/routes/logRoutes';
import enrollmentRoutes from './backend/routes/enrollmentRoutes';
import certificateRoutes from './backend/routes/certificateRoutes';
import { verifyTransporter } from './backend/utils/emailService';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json());

const angularApp = new AngularNodeAppEngine();

/**
 * Example Express Rest API endpoints can be defined here.
 * Uncomment and define endpoints as necessary.
 */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend funcionando y listo' });
});

// Registrar rutas
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/certificates', certificateRoutes);

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 3000;
  
  // Test connection to DB on startup
  testConnection().then(async () => {
    await initDatabase();
    verifyTransporter();
  });
  
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
