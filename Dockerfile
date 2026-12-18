FROM node:24-bookworm-slim AS storefront
WORKDIR /app
COPY package.json package-lock.json ./
COPY server/package.json ./server/
RUN npm ci --ignore-scripts
COPY . .
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3000 DB_PATH=/data/embercup.db
COPY server/package.json server/package-lock.json ./server/
# Node's bundled SQLite supports the original schema without native build tools.
RUN npm ci --prefix server --omit=dev --ignore-scripts && mkdir -p /data && chown node:node /data
COPY server/src ./server/src
COPY server/start-storefront.js ./server/start-storefront.js
COPY --from=storefront /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "server/start-storefront.js"]
