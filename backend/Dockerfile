FROM node:18-alpine AS base

WORKDIR /app

# Instalar dependências
COPY package.json package-lock.json* ./
RUN npm ci

# Copiar código fonte
COPY . .

# Build
RUN npm run build

# Produção
FROM node:18-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

# Copiar apenas arquivos necessários
COPY package.json package-lock.json* ./
RUN npm ci --only=production

COPY --from=base /app/dist ./dist
COPY --from=base /app/src/infrastructure/database ./src/infrastructure/database

EXPOSE 3000

CMD ["node", "dist/server.js"]
