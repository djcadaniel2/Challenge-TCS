# Etapa 1: Build
FROM node:20-alpine AS builder

# Directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./
COPY tsconfig.json ./

# Instalar dependencias (incluye devDependencies para compilar)
RUN npm ci

# Copiar código fuente
COPY src ./src

# Compilar TypeScript a JavaScript
RUN npm run build

# Verificar que dist/ se creó (debug)
RUN ls -la dist/

# Etapa 2: Production
FROM node:20-alpine AS production

# Instalar wget para healthcheck
RUN apk add --no-cache wget

# Directorio de trabajo
WORKDIR /app

# Copiar package.json y package-lock.json
COPY package*.json ./

# Instalar solo dependencias de producción
RUN npm ci --only=production

# Copiar código compilado desde la etapa builder
COPY --from=builder /app/dist ./dist

# Crear directorio para recibos
RUN mkdir -p /app/receipts

# Exponer puerto
EXPOSE 3000

# Variables de entorno por defecto
ENV NODE_ENV=production
ENV PORT=3000

# Comando para iniciar la aplicación
CMD ["node", "dist/index.js"]