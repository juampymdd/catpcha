# Stage 1: Base image
FROM oven/bun:1-alpine AS base
WORKDIR /app

# Stage 2: Install dependencies
FROM base AS install
RUN mkdir -p /temp/prod
COPY package.json bun.lock* /temp/prod/
RUN cd /temp/prod && bun install --frozen-lockfile --production

# Stage 3: Release image
FROM base AS release
# Install fonts (needed for SVG text logic even if using system fonts)
RUN apk add --no-cache ttf-dejavu fontconfig && fc-cache -f

# Copy production dependencies
COPY --from=install /temp/prod/node_modules node_modules

# Copy source code and documentation
COPY src ./src
COPY app.js .
COPY package.json .
COPY index.html .

# Security: use non-root user
USER bun
EXPOSE 3000/tcp

# Start with Bun
ENTRYPOINT [ "bun", "run", "app.js" ]
