import dotenv from 'dotenv'
import { connectDatabase } from './infrastructure/database/connection'
import { MongoTransactionRepository } from './infrastructure/database/MongoTransactionRepository'
import { InMemoryQueue } from './infrastructure/queue/InMemoryQueue'
import { LocalStorageService } from './infrastructure/storage/LocalStorageService'
import { TransactionService } from './application/services/TransactionService'
import { TransactionProcessingHandler } from './infrastructure/queue/handlers/TransactionProcessingHandler'
import { createApp } from './infrastructure/api/app'

dotenv.config()

const PORT = process.env.PORT || 3000

async function main() {
  try {
    
    await connectDatabase()

    const transactionRepository = new MongoTransactionRepository()
    const messageQueue = new InMemoryQueue()
    const storageService = new LocalStorageService('./receipts')

    //inicializamos el servicio de aplicación
    const transactionService = new TransactionService(
      transactionRepository,
      messageQueue,
      storageService
    )

    //registramos handlers de la cola
    const processingHandler = new TransactionProcessingHandler(
      transactionService.processTransaction
    )

    messageQueue.registerHandler('transaction-processing', (message) => {
      return processingHandler.handle(message)
    })

    const app = createApp(transactionService)

    app.listen(PORT, () => {
      console.log(`servidor escuchando en puerto ${PORT}`)
    })
  } catch (error) {
    console.error('error al iniciar la aplicación:', error)
    process.exit(1)
  }
}

process.on('unhandledRejection', (error) => {
  process.exit(1)
})

process.on('uncaughtException', (error) => {
  process.exit(1)
})

main()