import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';

import projectRoutes from './routes/project.routes';
import scanRoutes from './routes/scan.routes';
import contractRoutes from './routes/contract.routes';
import historyReportRoutes from './routes/historyReport.routes';
import consumerRoutes from './routes/consumer.routes';
import endpointQueryRoutes from './routes/endpointQuery.routes';

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  }),
);

app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'DriftGuard API is running.',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/projects', projectRoutes);
app.use('/api', scanRoutes);
app.use('/api', contractRoutes);
app.use('/api', historyReportRoutes);
app.use('/api', consumerRoutes);
app.use('/api', endpointQueryRoutes);

// Central error handler
app.use(
  (error: Error & { code?: string }, _req: Request, res: Response, _next: NextFunction) => {
    if (error.code === 'P2002') {
      res.status(409).json({
        success: false,
        message: 'This GitHub repository is already connected.',
      });
      return;
    }

    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Project not found.',
      });
      return;
    }

    console.error(error);

    res.status(500).json({
      success: false,
      message: 'Internal server error.',
    });
  },
);

export default app;