FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-fund --no-audit
COPY . .
RUN npm run build && npm prune --omit=dev --no-audit --no-fund

FROM node:22-bookworm-slim
ENV NODE_ENV=production
COPY --from=build /app/node_modules /app/node_modules
COPY --from=build /app/build /app/build
COPY drizzle /app/drizzle
WORKDIR /data
RUN chown node:node /data
USER node
EXPOSE 8080
CMD ["node", "/app/build/index.js"]
