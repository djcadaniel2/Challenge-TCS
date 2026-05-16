import express, { Application } from 'express'
import cors from 'cors'
import { createTransactionRoutes } from './routes/transactionRoutes'
import { TransactionController } from './controllers/TransactionController'
import { TransactionService } from '../../application/services/TransactionService'

export function createApp(transactionService: TransactionService): Application {
  const app = express()

  app.use(cors())
  app.use(express.json())

  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() })
  })

  const transactionController = new TransactionController(
    transactionService.createTransaction,
    transactionService.getTransaction
  )

  app.use('/api', createTransactionRoutes(transactionController))

  app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' })
  })

  return app
}