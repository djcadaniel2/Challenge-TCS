import { Router } from 'express'
import { TransactionController } from '../controllers/TransactionController'
export function createTransactionRoutes(controller: TransactionController): Router {
  const router = Router()

  router.post('/transactions', (req, res) => controller.create(req, res))
  router.get('/transactions/:id', (req, res) => controller.getById(req, res))

  return router
}