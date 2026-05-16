# TCS Backend Challenge - Sistema de Transacciones
Sistema de registro y procesamiento de transacciones financieras con arquitectura hexagonal.

## Inicio
### Prerrequisitos
- Docker >= 20.10
- Docker Compose >= 2.0
- Node.js >= 20 (solo para desarrollo local)

### Levantar la aplicación
```bash
# 1. Clonar el repositorio
git clone <tu-repositorio>
cd tcs-backend-challenge
# 2. Levantar con Docker Compose
docker-compose up
```

La aplicación estará disponible en:
- API: http://localhost:3000/api/transactions
- Health Check: http://localhost:3000/health

### Detener la aplicación

```bash
docker-compose down
```

### Limpiar todo (incluye volúmenes)

```bash
docker-compose down -v
```

---

## API Endpoints
### POST /api/transactions

Crear una nueva transacción.

**Request:**
```json
{
  "userId": "user-123",
  "amount": 500.50,
  "description": "Pago de servicios"
}
```

**Response (201):**
```json
{
  "transactionId": "a3bb189e-8bf9-3888-9912-ace4e6543002",
  "status": "PENDING",
  "message": "Transacción registrada exitosamente. En proceso de validación."
}
```

### GET /api/transactions/:id

Obtener el estado de una transacción.

**Response (200):**
```json
{
  "id": "a3bb189e-8bf9-3888-9912-ace4e6543002",
  "userId": "user-123",
  "amount": 500.50,
  "description": "Pago de servicios",
  "status": "APPROVED",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:02.000Z"
}
```

---

## Testing

```bash
# Instalar dependencias
npm install
# Ejecutar tests
npm test
# Tests en modo watch
npm run test:watch
# Cobertura
npm test -- --coverage
```

---

## Backup de MongoDB
### Crear backup

```bash
./backup.sh
```

Los backups se guardan en `./backups/` con timestamp.

### Restaurar backup

```bash
./restore.sh ./backups/tcs_challenge_20240115_103000.tar.gz
```

---

## Desarrollo Local

```bash
# Instalar dependencias
npm install
# Copiar .env.example a .env
cp .env.example .env
# Levantar solo MongoDB
docker-compose up mongodb
# Ejecutar en modo desarrollo
npm run dev
```

---
## Estructura del Proyecto

## ☁️ Deploy en AWS

### Opción 1: CloudFormation

```bash
# Crear stack
aws cloudformation create-stack \
  --stack-name tcs-backend-dev \
  --template-body file://cloudformation-template.yaml \
  --parameters ParameterKey=Environment,ParameterValue=dev \
  --capabilities CAPABILITY_NAMED_IAM

# Ver estado
aws cloudformation describe-stacks \
  --stack-name tcs-backend-dev

# Eliminar stack
aws cloudformation delete-stack \
  --stack-name tcs-backend-dev
```

### Opción 2: AWS SAM (recomendado para Lambda)

Ver `AWS_ARCHITECTURE.md` para detalles de la arquitectura serverless.