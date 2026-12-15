FROM node:22-alpine AS build
RUN apk add --no-cache openssl
WORKDIR /app

# Coolify injects build-time environment variables as build arguments.
ARG DATABASE_URL
ARG SHOPIFY_API_SECRET
RUN test -n "$DATABASE_URL" && test -n "$SHOPIFY_API_SECRET"

COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build && npm prune --omit=dev

FROM node:22-alpine AS runtime
RUN apk add --no-cache openssl curl
WORKDIR /app
ENV NODE_ENV=production PORT=3000

COPY --from=build --chown=node:node /app/package.json /app/package-lock.json ./
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/build ./build
COPY --from=build --chown=node:node /app/prisma ./prisma

USER node
EXPOSE 3000

HEALTHCHECK --interval=10s --timeout=5s --start-period=30s --retries=10 \
  CMD wget -q -O /dev/null http://127.0.0.1:3000/api/health || exit 1

CMD ["npm", "run", "docker-start"]
