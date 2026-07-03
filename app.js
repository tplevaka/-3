import express from 'express';
import { errors as celebrateErrors } from 'celebrate';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import dotenv from 'dotenv';
import announcementsRouter from './src/routes/announcements.routes.js';

dotenv.config();

const app = express();
app.use(express.json());

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Announcements API',
      version: '1.0.0',
      description: 'RESTful API for the announcements board',
    },
  },
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/announcements', announcementsRouter);

app.use((req, res) => {
  res.status(404).json({ message: 'Not found' });
});

app.use(celebrateErrors());

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err?.code === 'P2025') {
    return res.status(404).json({ message: 'Announcement not found' });
  }

  const status = err?.status || 500;
  const message = err?.message || 'Internal Server Error';
  res.status(status).json({ message });
});

const port = process.env.PORT ?? 3000;
app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});
