# ResumeMaker

A modern, elegant resume builder application with React frontend and Spring Boot backend.

## Features

- 🔐 **User Authentication** - JWT-based authentication with email verification
- 📝 **Resume Editor** - Step-by-step wizard with live preview
- 🎨 **10 Professional Templates** - Executive, Modern Pro, Minimalist, Creative, and more
- 📤 **Export Options** - Download as PDF or DOCX
- 📥 **PDF Import** - Upload and parse existing resumes
- 🔗 **Public Sharing** - Share resumes with custom links
- 📂 **Organization** - Folders and tags for managing multiple resumes
- 📜 **Version History** - Track and restore previous versions
- 🌙 **Dark Mode** - Full light/dark theme support
- 📱 **Responsive** - Works on desktop and mobile

## Tech Stack

### Frontend
- React 18 + TypeScript
- Vite
- Pure CSS/SCSS with CSS Modules
- Zustand (state management)
- React Router v6
- Tiptap (rich text editor)

### Backend
- Spring Boot 3.x
- Java 17
- Spring Security + JWT
- Spring Data JPA
- PostgreSQL
- OpenPDF (PDF generation)
- Apache POI (DOCX generation)
- Apache PDFBox (PDF parsing)

### Infrastructure
- Docker & Docker Compose
- Nginx (production)
- pgAdmin (development)

## Getting Started

### Prerequisites

- Docker & Docker Compose
- Node.js 20+ (for local frontend development)
- Java 17+ (for local backend development)
- Maven (for local backend development)

### Quick Start with Docker

1. **Clone the repository**
   ```bash
   cd resume-builder
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your settings
   ```

3. **Start the application**
   ```bash
   # For local development
   cd docker
   docker-compose -f docker-compose.yml -f docker-compose.local.yml --env-file ../.env.local up --build
   ```

4. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8080
   - pgAdmin: http://localhost:5050
   - Swagger UI: http://localhost:8080/swagger-ui.html

### Local Development (Without Docker)

#### Backend

```bash
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=local
```

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Project Structure

```
resume-builder/
├── frontend/               # React + Vite application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── services/      # API services
│   │   ├── store/         # Zustand stores
│   │   ├── styles/        # Global styles and variables
│   │   ├── types/         # TypeScript type definitions
│   │   └── templates/     # Resume templates
│   └── ...
├── backend/               # Spring Boot application
│   ├── src/main/java/
│   │   └── com/resumemaker/
│   │       ├── config/    # Configuration classes
│   │       ├── controller/ # REST controllers
│   │       ├── dto/       # Data transfer objects
│   │       ├── entity/    # JPA entities
│   │       ├── exception/ # Custom exceptions
│   │       ├── repository/ # JPA repositories
│   │       ├── security/  # Security configuration
│   │       └── service/   # Business logic
│   └── ...
├── docker/                # Docker configurations
│   ├── docker-compose.yml
│   ├── docker-compose.local.yml
│   ├── docker-compose.dev.yml
│   └── docker-compose.prod.yml
└── ...
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `POSTGRES_HOST` | PostgreSQL host | `localhost` |
| `POSTGRES_PORT` | PostgreSQL port | `5432` |
| `POSTGRES_DB` | Database name | `resumemaker` |
| `POSTGRES_USER` | Database user | `resumemaker` |
| `POSTGRES_PASSWORD` | Database password | - |
| `JWT_SECRET` | JWT signing key | - |
| `JWT_EXPIRATION` | Token expiration (ms) | `86400000` |
| `MAIL_HOST` | SMTP host | `smtp.gmail.com` |
| `MAIL_PORT` | SMTP port | `587` |
| `MAIL_USERNAME` | SMTP username | - |
| `MAIL_PASSWORD` | SMTP password | - |

## API Documentation

When running locally, access Swagger UI at:
http://localhost:8080/swagger-ui.html

## License

MIT License
