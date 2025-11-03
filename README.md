# Task CRUD - MERN Stack Application

A full-stack MERN (MongoDB, Express, React, Node.js) application with CRUD operations supporting multiple databases.

## Features

-  CRUD APIs with success responses
-  Swagger API documentation
-  Comprehensive logging system with custom format
-  Database integration with CRUD operations
-  Support for multiple databases (MongoDB, PostgreSQL, MySQL)
-  Docker configuration
- 0 Docker Compose setup for easy deployment

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB / PostgreSQL / MySQL
- Swagger for API documentation
- Custom logging system

### Frontend
- React
- Axios for API calls
- Modern UI with responsive design

## Project Structure

```
task-curd/
├── backend/
│   ├── config/
│   │   └── database.js       # Database configuration for all DB types
│   ├── models/
│   │   └── itemModel.js      # Item data model
│   ├── routes/
│   │   └── itemRoutes.js     # API routes with Swagger docs
│   ├── services/
│   │   └── itemService.js    # Business logic layer
│   ├── utils/
│   │   └── logger.js         # Custom logging system
│   ├── logs/                 # Log files directory
│   ├── server.js             # Express server
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml        # Multi-service Docker setup
└── README.md
```

## Logging Format

The application uses a custom logging format:
```
datetime|logLevel|module|file|function|line|logMsg
```

Example:
```
2024-01-15 10:30:45.123|INFO|itemService|itemService.js|create|14|Item created successfully with ID: 123
```

Log files are stored in `backend/logs/app-YYYY-MM-DD.log`

## API Endpoints

All endpoints return success responses with the following structure:
```json
{
  "success": true,
  "data": {...},
  "message": "Operation successful"
}
```

### CRUD Operations

- `GET /api/items` - Get all items
- `GET /api/items/:id` - Get item by ID
- `POST /api/items` - Create new item
- `PUT /api/items/:id` - Update item
- `DELETE /api/items/:id` - Delete item

### Documentation

- `GET /api-docs` - Swagger API documentation
- `GET /health` - Health check endpoint

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Docker and Docker Compose (optional)

### Local Development

1. **Backend Setup**

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and set DB_TYPE (mongodb, mysql, postgres)
npm start
```

2. **Frontend Setup**

```bash
cd frontend
npm install
npm start
```

### Environment Variables

Create a `.env` file in the `backend` directory:

```env
PORT=5000
DB_TYPE=mongodb  # Options: mongodb, mysql, postgres

# MongoDB
MONGODB_URI=mongodb://localhost:27017/taskcrud

# MySQL
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DATABASE=taskcrud
MYSQL_PORT=3306

# PostgreSQL
POSTGRES_HOST=localhost
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DATABASE=taskcrud
POSTGRES_PORT=5432
```

## Docker Deployment

### Using Docker Compose (Recommended)

This will start all services including databases:

```bash
# Set DB_TYPE in docker-compose.yml or as environment variable
DB_TYPE=mongodb docker-compose up -d

# For different databases:
DB_TYPE=mysql docker-compose up -d
DB_TYPE=postgres docker-compose up -d
```

### Individual Docker Build:

```bash
# Build backend image
cd backend
docker build -t task-crud-backend .

# Build frontend image
cd ../frontend
docker build -t task-crud-frontend .

# Run backend
docker run -p 5000:5000 -e DB_TYPE=mongodb -e MONGODB_URI=mongodb://host.docker.internal:27017/taskcrud task-crud-backend

# Run frontend
docker run -p 3000:3000 task-crud-frontend
```

## Database Switching

To switch between databases, change the `DB_TYPE` environment variable:

- `mongodb` - MongoDB (default)
- `mysql` - MySQL
- `postgres` or `postgresql` - PostgreSQL

The application will automatically handle the connection and table/collection creation.

## Testing the Application

1. Start the backend server
2. Access Swagger docs at `http://localhost:5000/api-docs`
3. Test CRUD operations via Swagger UI or frontend
4. Check logs in `backend/logs/` directory
5. Switch database types and verify functionality

## Docker Repository

After testing, you can push the images to a Docker registry:

```bash
# Tag images
docker tag task-crud-backend your-registry/task-crud-backend:latest
docker tag task-crud-frontend your-registry/task-crud-frontend:latest

# Push to registry
docker push your-registry/task-crud-backend:latest
docker push your-registry/task-crud-frontend:latest
```

Share the repository details with the DevOps team.

## Access Points

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000`
- Swagger Docs: `http://localhost:5000/api-docs`
- Health Check: `http://localhost:5000/health`

## Notes

- All APIs return success responses only (as per requirements)
- Logs are automatically created with the specified format
- The application supports hot-switching between databases
- All SQL databases auto-create the `items` table on first connection

