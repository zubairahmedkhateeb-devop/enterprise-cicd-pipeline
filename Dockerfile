# =========================================================================
# Multi-stage Dockerfile for the Enterprise CI/CD Pipeline API.
#
# Stage 1 ("deps"):   Installs ALL dependencies (including devDependencies)
#                     so we can run lint/test if needed and prune later.
# Stage 2 ("build"):  Copies source code alongside installed dependencies.
#                     Placeholder stage kept separate so future projects
#                     that need a real build/transpile step (TypeScript,
#                     bundlers, etc.) can slot it in without restructuring.
# Stage 3 ("runtime"): Minimal final image containing ONLY production
#                     dependencies and application source - no dev tools,
#                     no test files, no build cache. Runs as a non-root
#                     user for security.
#
# Result: a small, secure, reproducible production image.
# =========================================================================

# ---- Stage 1: install dependencies ----
FROM node:18-alpine AS deps
WORKDIR /usr/src/app

# Copy only manifest files first to maximize Docker layer caching -
# dependencies are only reinstalled when package*.json actually changes.
COPY package*.json ./
RUN npm ci

# ---- Stage 2: build/prepare application source ----
FROM node:18-alpine AS build
WORKDIR /usr/src/app
COPY --from=deps /usr/src/app/node_modules ./node_modules
COPY . .
# Remove devDependencies now that any build step (if added later) is done,
# leaving only what's needed to run the app in production.
RUN npm prune --omit=dev

# ---- Stage 3: final minimal runtime image ----
FROM node:18-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /usr/src/app

# Create and use a non-root user for defense-in-depth container security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=build /usr/src/app/node_modules ./node_modules
COPY --from=build /usr/src/app/src ./src
COPY --from=build /usr/src/app/package*.json ./

USER appuser

EXPOSE 3000

# Docker-native health check hitting our /health endpoint
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"

CMD ["node", "src/server.js"]
