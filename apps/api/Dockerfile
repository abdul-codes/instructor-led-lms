# ---- Build ----
FROM node:22-alpine AS build
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY tsconfig.json drizzle.config.ts ./
COPY src ./src
RUN pnpm build

# ---- Runtime ----
FROM node:22-alpine
RUN corepack enable
WORKDIR /app
ENV NODE_ENV=production
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod --frozen-lockfile
COPY --from=build /app/dist ./dist
# Drizzle migrations run at deploy time (see README / release command)
COPY drizzle ./drizzle
RUN mkdir -p /app/uploads
EXPOSE 3001
CMD ["node", "dist/index.js"]
