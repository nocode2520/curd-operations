require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const logger = require('./utils/logger');
const dbConfig = require('./config/database');
const itemRoutes = require('./routes/itemRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger Configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Task CRUD API',
      version: '1.0.0',
      description: 'MERN Stack CRUD API with multiple database support',
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: 'Development server',
      },
    ],
  },
  apis: ['./routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use('/api/items', itemRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  logger.info('Health check endpoint called', 'server.js', 'GET /health', 24);
  res.json({ status: 'ok', message: 'Server is running' });
});

// Initialize database connection
dbConfig.connect()
  .then(() => {
    logger.info('Database connected successfully', 'server.js', 'dbConfig.connect', 30);
    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`, 'server.js', 'app.listen', 32);
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
    });
  })
  .catch((error) => {
    logger.error(`Database connection failed: ${error.message}`, 'server.js', 'dbConfig.connect', 37);
    console.error('Database connection failed:', error);
  });

module.exports = app;

