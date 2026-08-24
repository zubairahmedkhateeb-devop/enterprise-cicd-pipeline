# Enterprise CI/CD Pipeline with GitHub Actions & Docker

[![CI/CD Pipeline](https://github.com/zubairkhateeb/enterprise-cicd-pipeline/actions/workflows/ci.yml/badge.svg)](https://github.com/zubairkhateeb/enterprise-cicd-pipeline/actions/workflows/ci.yml)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](https://nodejs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Docker](https://img.shields.io/badge/Docker-Multi--stage-2496ED?logo=docker&logoColor=white)](Dockerfile)

A production-style Node.js/Express REST API with a **fully automated CI/CD pipeline** — linting, testing, Docker image builds, and container health verification — running entirely on **free, local tooling**. No cloud provider, no paid services, no billing surprises.

Built to demonstrate real-world DevOps practices: containerization, automated testing, structured logging, centralized error handling, input validation, and CI/CD automation with GitHub Actions.

---

## Table of Contents

- [Why This Project](#why-this-project)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Folder Structure](#folder-structure)
- [Getting Started](#getting-started)
- [Running with Docker](#running-with-docker)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [CI/CD Pipeline Explained](#cicd-pipeline-explained)
- [Screenshots](#screenshots)
- [Future Improvements](#future-improvements)
- [What I Learned](#what-i-learned)
- [Skills Demonstrated](#skills-demonstrated)
- [Interview Q&A](#interview-qa)
- [License](#license)

---

## Why This Project

Most tutorial projects stop at "hello world." This one goes further by wiring together the pieces that actually show up in a junior DevOps/backend role:

- A real REST API with CRUD, not just a health check
- **Multi-stage Docker builds** for small, secure production images
- A **GitHub Actions pipeline** that lints, tests, builds, and *verifies the container actually boots* before calling the pipeline green
- Centralized error handling, structured logging, and request validation — the boring-but-essential stuff that separates production code from a script
- 100% free to run: no AWS/Azure/GCP account required

---

## Tech Stack

| Category            | Technology                          |
|---------------------|--------------------------------------|
| Runtime              | Node.js 18 LTS                      |
| Framework            | Express.js                          |
| Containerization     | Docker, Docker Compose              |
| CI/CD                | GitHub Actions                      |
| Testing              | Jest, Supertest                     |
| Code Quality         | ESLint, Prettier                    |
| Validation           | Joi                                 |
| Logging              | Winston                             |
| API Docs             | Swagger / OpenAPI 3.0               |
| Config               | dotenv                              |
| Security Headers     | Helmet, CORS                        |

---

## Architecture

### High-Level System Architecture

```mermaid
flowchart LR
    Client[Client / Browser / Postman] -->|HTTP Request| API[Express API]
    API --> MW1[Helmet + CORS]
    MW1 --> MW2[Request Logger]
    MW2 --> Routes[Routes: /health, /api/v1/items]
    Routes --> Validate[Joi Validation Middleware]
    Validate --> Controller[Controllers]
    Controller --> Service[Service Layer]
    Service --> Store[(In-Memory Data Store)]
    Controller --> ErrorHandler[Centralized Error Handler]
    ErrorHandler --> Client
    API --> Logger[(Winston Logger)]
    API --> Docs[Swagger UI - /api-docs]
```

### Request Flow (CRUD Example)

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Router
    participant V as Validator (Joi)
    participant Ctrl as Controller
    participant S as Service
    participant E as Error Handler

    C->>R: POST /api/v1/items
    R->>V: validate(req.body)
    alt validation fails
        V-->>E: throw ApiError(400)
        E-->>C: 400 JSON error response
    else validation passes
        V->>Ctrl: next()
        Ctrl->>S: createItem(data)
        S-->>Ctrl: new item
        Ctrl-->>C: 201 Created + item JSON
    end
```

### CI/CD Deployment Flow

```mermaid
flowchart TD
    Dev[Developer pushes code] --> GH[GitHub Repository]
    GH --> Trigger[GitHub Actions Triggered]
    Trigger --> Install[Install Dependencies - npm ci]
    Install --> Lint[Run ESLint]
    Lint --> Format[Check Prettier Formatting]
    Format --> Test[Run Jest Tests + Coverage]
    Test --> DockerBuild[Build Multi-Stage Docker Image]
    DockerBuild --> Run[Run Container]
    Run --> Verify[Curl /health Endpoint]
    Verify -->|Healthy| Pass[Pipeline Passes ✅]
    Verify -->|Unhealthy| Fail[Pipeline Fails ❌ - Logs Printed]
```

### Docker Multi-Stage Build

```mermaid
flowchart LR
    subgraph Stage1[Stage 1: deps]
        A[node:18-alpine] --> B[npm ci - all dependencies]
    end
    subgraph Stage2[Stage 2: build]
        C[Copy node_modules + source] --> D[npm prune --omit=dev]
    end
    subgraph Stage3[Stage 3: runtime]
        E[Fresh node:18-alpine] --> F[Copy only prod node_modules + src]
        F --> G[Run as non-root user]
        G --> H[EXPOSE 3000 + HEALTHCHECK]
    end
    Stage1 --> Stage2 --> Stage3
```

---

## Folder Structure

```
enterprise-cicd-pipeline/
├── .github/
│   └── workflows/
│       └── ci.yml                 # GitHub Actions CI/CD pipeline definition
├── docs/
│   └── screenshots/                # Screenshots referenced in this README
├── src/
│   ├── config/
│   │   ├── index.js                # Centralized environment configuration
│   │   └── logger.js                # Winston logger setup
│   ├── controllers/
│   │   └── items.controller.js      # HTTP request/response handling
│   ├── docs/
│   │   └── swagger.js               # OpenAPI/Swagger spec generation
│   ├── middlewares/
│   │   ├── errorHandler.js          # Centralized error handling
│   │   ├── notFound.js              # 404 handler
│   │   ├── requestLogger.js         # HTTP request logging
│   │   └── validate.js              # Joi validation middleware factory
│   ├── routes/
│   │   ├── health.routes.js         # Health check endpoint
│   │   └── items.routes.js          # Items CRUD endpoints + Swagger docs
│   ├── services/
│   │   └── items.service.js         # Business/data logic (in-memory store)
│   ├── utils/
│   │   └── ApiError.js              # Custom operational error class
│   ├── validators/
│   │   └── items.validator.js       # Joi schemas
│   ├── app.js                        # Express app assembly (no listen())
│   └── server.js                     # Server bootstrap + graceful shutdown
├── tests/
│   ├── health.test.js                # Health/root/404 route tests
│   └── items.test.js                 # Full CRUD lifecycle tests
├── .dockerignore
├── .editorconfig
├── .env.example
├── .eslintrc.json
├── .gitignore
├── .prettierrc
├── docker-compose.dev.yml            # Dev compose (hot reload)
├── docker-compose.yml                # Production-like compose
├── Dockerfile                         # Multi-stage production build
├── jest.config.js
├── LICENSE
├── package.json
└── README.md
```

---

## Getting Started

### Prerequisites (all free)

- [Node.js LTS (18+)](https://nodejs.org)
- [Git](https://git-scm.com/)
- [VS Code](https://code.visualstudio.com/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for the containerized workflow)
- A free [GitHub](https://github.com/) account

### 1. Clone the repository

```bash
git clone https://github.com/zubairkhateeb/enterprise-cicd-pipeline.git
cd enterprise-cicd-pipeline
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
copy .env.example .env
```
*(On macOS/Linux use `cp .env.example .env` instead.)*

### 4. Run the app locally

```bash
npm run dev
```

The API will be available at **http://localhost:3000**, with Swagger docs at **http://localhost:3000/api-docs**.

### 5. Lint, format, and test

```bash
npm run lint
npm run format:check
npm test
```

---

## Running with Docker

Everything below runs 100% locally through Docker Desktop — no cloud account needed.

### Build and run with Docker Compose (recommended)

```bash
docker compose up --build
```

### Development mode with hot reload

```bash
docker compose -f docker-compose.dev.yml up --build
```

### Manual Docker commands

```bash
# Build the image
docker build -t enterprise-cicd-pipeline:latest .

# Run the container
docker run -p 3000:3000 --env-file .env enterprise-cicd-pipeline:latest

# Check container health
docker ps
curl http://localhost:3000/health
```

---

## API Documentation

Interactive Swagger UI is served at:

```
http://localhost:3000/api-docs
```

### Key Endpoints

| Method | Endpoint               | Description             |
|--------|------------------------|--------------------------|
| GET    | `/health`               | Health check             |
| GET    | `/api/v1/items`         | List all items            |
| GET    | `/api/v1/items/:id`     | Get a single item         |
| POST   | `/api/v1/items`         | Create a new item          |
| PUT    | `/api/v1/items/:id`     | Update an existing item    |
| DELETE | `/api/v1/items/:id`     | Delete an item              |

Example request:

```bash
curl -X POST http://localhost:3000/api/v1/items \
  -H "Content-Type: application/json" \
  -d '{"name":"Wireless Mouse","description":"Ergonomic mouse","quantity":10}'
```

---

## Testing

The project uses **Jest** for unit/integration testing and **Supertest** for exercising the Express app in-memory (no real network port required).

```bash
npm test
```

This generates a coverage report in `coverage/` and enforces minimum coverage thresholds configured in `jest.config.js`. Current suite covers:

- Health/root/404 route behavior
- Full CRUD lifecycle for the Items resource (create, read, update, delete)
- Validation failure paths
- Not-found error paths

---

## CI/CD Pipeline Explained

The pipeline is defined in `.github/workflows/ci.yml` and runs automatically on every push/PR to `main`. It has two jobs:

**Job 1 — `build-and-test`** (runs on a matrix of Node 18.x and 20.x):
1. Checkout code
2. Set up Node.js with npm caching
3. Install dependencies with `npm ci` (deterministic, uses the lockfile)
4. Run ESLint
5. Check Prettier formatting
6. Run the Jest test suite with coverage
7. Upload the coverage report as a workflow artifact

**Job 2 — `docker-build-and-verify`** (runs after Job 1 succeeds):
1. Checkout code
2. Set up Docker Buildx
3. Build the multi-stage production Docker image (with GitHub Actions layer caching)
4. Run a container from that image
5. Poll `/health` with `curl` until it responds `200 OK` (or fail the pipeline and print logs)
6. Clean up the container

If any step fails, the pipeline stops and reports a red ❌ status on the commit/PR — exactly like a real production gate would.

---

## Screenshots

> Add your own screenshots to `docs/screenshots/` and reference them here, for example:

```md
![Swagger UI](docs/screenshots/swagger-ui.png)
![GitHub Actions Passing](docs/screenshots/github-actions-run.png)
![Docker Desktop](docs/screenshots/docker-desktop.png)
```

---

## Future Improvements

- Replace the in-memory data store with a free-tier database (SQLite or MongoDB Atlas free tier) for real persistence
- Add rate limiting (`express-rate-limit`) and request throttling
- Add integration with a container registry (e.g. GitHub Container Registry, which is free for public repos) to publish images from CI
- Add Kubernetes manifests (Deployment, Service, Ingress) and a `kind`/`minikube`-based local deployment stage
- Add authentication/authorization (JWT) middleware and role-based access control
- Add end-to-end tests with a tool like Supertest against a running Docker container in CI
- Add a `CHANGELOG.md` and semantic-release for automated versioning
- Add Prometheus metrics endpoint (`/metrics`) for observability

---

## What I Learned

- How to structure a Node.js/Express application using clean separation of concerns (routes → controllers → services), which made testing dramatically easier
- Why multi-stage Docker builds matter: the final image only ships production dependencies and application code, not devDependencies, build tools, or test files
- How to design a centralized error-handling strategy using a custom `ApiError` class so every part of the app fails predictably and consistently
- How to write a CI/CD pipeline that doesn't just "build" but actually *proves* the artifact works, by booting the container and hitting its health endpoint
- The importance of validation at the boundary (Joi) so bad data never reaches business logic
- How graceful shutdown (`SIGTERM`/`SIGINT` handling) matters once an app runs inside a container orchestrator that regularly stops/restarts containers

---

## Skills Demonstrated

`Node.js` · `Express.js` · `REST API Design` · `Docker` · `Multi-stage Builds` · `Docker Compose` · `GitHub Actions` · `CI/CD Pipelines` · `Jest` · `Supertest` · `Test-Driven Development` · `ESLint` · `Prettier` · `Joi Validation` · `Winston Logging` · `Centralized Error Handling` · `Swagger/OpenAPI` · `Clean Code / SOLID Principles` · `Git Version Control`

---

## Interview Q&A

### CI/CD & DevOps Concepts

**Q: What is CI/CD, and how does this project implement it?**
A: CI (Continuous Integration) means automatically building and testing every code change to catch problems early. CD (Continuous Delivery/Deployment) means automatically preparing (and optionally shipping) a deployable artifact once those checks pass. In this project, every push triggers a GitHub Actions workflow that installs dependencies, lints, tests, builds a Docker image, and boots the container to verify it's healthy — that whole chain is the CI/CD pipeline.

**Q: Why do you run the pipeline on a matrix of Node.js versions?**
A: To catch compatibility issues early. If the app only works on one specific Node version, that's a hidden risk. Testing against Node 18.x and 20.x in parallel gives confidence the app works across LTS versions teams commonly run.

**Q: What happens if a test fails in the pipeline?**
A: The `build-and-test` job fails immediately, GitHub marks the commit/PR with a red ❌, and the dependent `docker-build-and-verify` job is skipped (via `needs:`), since there's no point building a Docker image from code that doesn't pass its own tests.

**Q: Why verify the container after building it, instead of just checking the build succeeded?**
A: A successful `docker build` only proves the image was *assembled* correctly — it says nothing about whether the app actually *starts* and responds to traffic. Booting the container and polling `/health` closes that gap and catches issues like a missing environment variable or a startup crash that a build step alone would miss.

### Docker

**Q: Why use a multi-stage Dockerfile instead of a single-stage one?**
A: A single-stage build would ship devDependencies, test files, and build caches into production, bloating the image and increasing attack surface. Multi-stage builds let you install everything needed to prepare the app in early stages, then copy only the final, pruned artifacts into a clean, minimal runtime image.

**Q: Why does the final stage run as a non-root user?**
A: Defense in depth. If an attacker ever exploited a vulnerability inside the container, running as a non-root user limits what they could do to the container's filesystem and processes, rather than having full root access.

**Q: What's the difference between `docker-compose.yml` and `docker-compose.dev.yml` in this project?**
A: `docker-compose.yml` builds and runs the final production-optimized image built from the `runtime` stage. `docker-compose.dev.yml` stops at the `build` stage (which still has devDependencies like nodemon), mounts source code as a volume, and runs `nodemon` so local code changes reload automatically without rebuilding the image.

### Node.js / Express / Testing

**Q: Why is `app.js` separated from `server.js`?**
A: `app.js` only assembles Express middleware and routes and exports the `app` object — it never calls `.listen()`. That means tests can `require('../src/app')` and use Supertest to exercise routes in-memory, without binding to a real network port. `server.js` is the only file responsible for actually starting the HTTP server and handling process signals.

**Q: How does centralized error handling work here?**
A: Route handlers and services throw or forward instances of a custom `ApiError` class (with a status code and a flag distinguishing "expected" operational errors from unexpected bugs). A single Express error-handling middleware, registered last, catches everything, logs full details server-side, and returns a clean, consistent JSON error response — hiding internal details in production for non-operational errors.

**Q: How is input validated?**
A: Using Joi schemas defined per-resource (e.g. `items.validator.js`), applied through a generic `validate(schema)` middleware factory. Invalid requests never reach the controller or service layer — they're rejected early with a 400 and a list of human-readable validation messages.

### Behavioral / Project Explanation

**Q: How would you explain this project in an interview in 60 seconds?**
A: "I built a small but production-styled REST API in Node.js and Express with full CRUD, health checks, validation, structured logging, and centralized error handling. I containerized it with a multi-stage Dockerfile to keep the final image small and secure, running as a non-root user. Then I wired up a GitHub Actions pipeline that lints, tests, builds the Docker image, and actually boots the container to verify the health endpoint responds — so a green pipeline means the artifact genuinely works, not just that it compiled. Everything runs on free tooling: GitHub's hosted runners, Docker Desktop locally, no cloud costs."

---

## License

This project is licensed under the [MIT License](LICENSE).
