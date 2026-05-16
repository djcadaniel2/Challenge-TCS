# AWS_ARCHITECTURE.md

# Arquitectura AWS Serverless - Sistema de Transacciones

## 🏗️ Diagrama de Arquitectura

---

## 📋 Componentes de la Arquitectura

### 1. Amazon API Gateway
**Propósito:** Punto de entrada HTTP para las peticiones de los clientes.

**Características:**
- REST API con autenticación mediante API Keys
- Rate limiting: 1000 req/segundo por API Key
- Request validation (validar schema JSON antes de llegar a Lambda)
- CORS habilitado para frontend
- Logs de acceso a CloudWatch

**Endpoints:**
- `POST /transactions` → Lambda de creación
- `GET /transactions/{id}` → Lambda de consulta

---

### 2. AWS Lambda - API Handler
**Propósito:** Procesar las peticiones HTTP y registrar transacciones.

**Configuración:**
- Runtime: Node.js 20.x
- Memoria: 512 MB
- Timeout: 10 segundos
- Concurrency: 100 ejecuciones simultáneas

**Flujo:**
1. Recibe petición de API Gateway
2. Valida datos de entrada
3. Crea registro en DynamoDB (estado: PENDING)
4. Envía mensaje a SQS
5. Retorna 201 Created

**Variables de entorno:**
- `DYNAMODB_TABLE_NAME`: transactions
- `SQS_QUEUE_URL`: URL de la cola SQS
- `AWS_REGION`: us-east-1

---

### 3. Amazon DynamoDB
**Propósito:** Base de datos NoSQL para almacenar transacciones.

**Tabla: `transactions`**

| Atributo | Tipo | Descripción |
|----------|------|-------------|
| `id` (PK) | String | UUID de la transacción |
| `userId` | String | ID del usuario |
| `amount` | Number | Monto de la transacción |
| `description` | String | Descripción |
| `status` | String | PENDING / APPROVED / REJECTED |
| `createdAt` | String | ISO timestamp |
| `updatedAt` | String | ISO timestamp |

**Índices:**
- GSI: `userId-createdAt-index` (para consultar transacciones por usuario)

**Configuración:**
- Modo: On-Demand (auto-scaling)
- Point-in-time recovery: Habilitado
- Encryption: AWS managed key

---

### 4. Amazon SQS
**Propósito:** Cola de mensajes para procesamiento asíncrono.

**Cola: `transaction-processing-queue`**

**Configuración:**
- Tipo: Standard Queue
- Visibility timeout: 30 segundos
- Message retention: 4 días
- Dead Letter Queue: `transaction-dlq` (después de 3 reintentos)

**Formato del mensaje:**
```json
{
  "transactionId": "uuid-aqui"
}
```

---

### 5. AWS Lambda - Processor
**Propósito:** Procesar transacciones de forma asíncrona.

**Configuración:**
- Runtime: Node.js 20.x
- Memoria: 1024 MB
- Timeout: 30 segundos
- Batch size: 10 mensajes
- Retry: 3 intentos

**Flujo:**
1. Lee mensaje de SQS
2. Obtiene transacción de DynamoDB
3. Simula análisis de fraude (2 segundos)
4. Aprueba o rechaza según reglas de negocio
5. Si aprueba: genera recibo JSON y lo sube a S3
6. Actualiza estado en DynamoDB
7. Elimina mensaje de SQS

---

### 6. Amazon S3
**Propósito:** Almacenar recibos de transacciones aprobadas.

**Bucket: `tcs-transaction-receipts`**

**Configuración:**
- Versioning: Habilitado
- Encryption: AES-256 (SSE-S3)
- Lifecycle policy: Archivar a Glacier después de 90 días
- Public access: Bloqueado

**Estructura de objetos:**

---

### 7. AWS Secrets Manager
**Propósito:** Almacenar credenciales de forma segura.

**Secrets almacenados:**
- `tcs/dynamodb/credentials` (si usáramos RDS en lugar de DynamoDB)
- `tcs/api/keys` (API keys para servicios externos)

**Configuración:**
- Rotation: Automática cada 90 días
- Encryption: AWS KMS

---

### 8. Amazon CloudWatch
**Propósito:** Monitoreo, logs y alertas.

**Logs:**
- `/aws/lambda/tcs-api-handler`
- `/aws/lambda/tcs-processor`
- `/aws/apigateway/tcs-api`

**Métricas personalizadas:**
- `TransactionsCreated`
- `TransactionsApproved`
- `TransactionsRejected`
- `ProcessingLatency`

**Alarmas:**
- Lambda errors > 5% en 5 minutos → SNS notification
- SQS messages age > 5 minutos → SNS notification
- API Gateway 5xx errors > 10 en 5 minutos → SNS notification

---

## 🔐 Seguridad

### 1. IAM Roles

**Lambda API Handler Role:**
```json
{
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:PutItem",
        "dynamodb:GetItem"
      ],
      "Resource": "arn:aws:dynamodb:*:*:table/transactions"
    },
    {
      "Effect": "Allow",
      "Action": ["sqs:SendMessage"],
      "Resource": "arn:aws:sqs:*:*:transaction-processing-queue"
    },
    {
      "Effect": "Allow",
      "Action": ["logs:CreateLogGroup", "logs:CreateLogStream", "logs:PutLogEvents"],
      "Resource": "*"
    }
  ]
}
```

**Lambda Processor Role:**
```json
{
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:GetItem",
        "dynamodb:UpdateItem"
      ],
      "Resource": "arn:aws:dynamodb:*:*:table/transactions"
    },
    {
      "Effect": "Allow",
      "Action": [
        "sqs:ReceiveMessage",
        "sqs:DeleteMessage",
        "sqs:GetQueueAttributes"
      ],
      "Resource": "arn:aws:sqs:*:*:transaction-processing-queue"
    },
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject"],
      "Resource": "arn:aws:s3:::tcs-transaction-receipts/*"
    }
  ]
}
```

---

### 2. VPC (Opcional)
Para mayor seguridad, las Lambdas pueden ejecutarse dentro de una VPC privada con:
- NAT Gateway para acceso a internet
- VPC Endpoints para DynamoDB y S3 (sin salir a internet)

---

## 💰 Estimación de Costos (uso moderado)

| Servicio | Uso mensual | Costo estimado |
|----------|-------------|----------------|
| API Gateway | 1M requests | $3.50 |
| Lambda API Handler | 1M invocations, 512MB, 1s avg | $2.08 |
| Lambda Processor | 1M invocations, 1GB, 3s avg | $12.50 |
| DynamoDB | 1M writes, 2M reads, 1GB storage | $1.56 |
| SQS | 1M requests | $0.40 |
| S3 | 1GB storage, 500K PUT | $0.53 |
| CloudWatch Logs | 5GB ingestion, 1GB storage | $2.53 |
| **TOTAL** | | **~$23/mes** |

**Nota:** Costos bajo Free Tier pueden ser $0 los primeros 12 meses.

---

## 📈 Escalabilidad

**Capacidad actual:**
- API Gateway: 10,000 req/segundo
- Lambda: 1,000 ejecuciones concurrentes
- DynamoDB: Auto-scaling ilimitado
- SQS: Throughput ilimitado

**Para escalar:**
- Aumentar límites de concurrencia de Lambda
- Usar DynamoDB Auto Scaling
- Implementar caching con CloudFront + API Gateway Cache

---

## 🔄 Alta Disponibilidad

- **Multi-AZ:** Todos los servicios se replican en múltiples zonas
- **Auto-scaling:** Lambda y DynamoDB escalan automáticamente
- **Dead Letter Queue:** Mensajes fallidos se almacenan para reprocesamiento
- **Backup:** DynamoDB Point-in-time recovery

---

## 📊 Monitoreo y Observabilidad

### Dashboards en CloudWatch:
1. **API Performance**
   - Request count
   - Latency (p50, p99)
   - Error rate

2. **Transaction Processing**
   - Transactions per minute
   - Approval rate
   - Processing latency

3. **System Health**
   - Lambda errors
   - SQS queue depth
   - DynamoDB throttles

---

## 🚀 CI/CD

**Propuesta con AWS CodePipeline:**