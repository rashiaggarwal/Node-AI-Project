# --- Stage 1: Build Stage ---
From node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci
RUN npx prisma generate
COPY . .

# --- Stage 2: Production Runner Stage ---
FROM node:20-alpine AS Runner
WORKDIR /app
ENV NODE_ENV=production

#Run as a non-root user for security
USER node

COPY package*.json ./
RUN npm ci --only=production

COPY --chown=node:node --from=builder /app/prisma ./prisma
COPY --chown=node:node --from=builder /app/src ./src
COPY --chown=node:node --from=builder /app/server.js ./

EXPOSE 3000
CMD ["node", "server.js"]