import { Request, Response } from 'express'
import { CreateTransaction } from '../../../domain/use-cases/CreateTransaction'
import { GetTransaction } from '../../../domain/use-cases/GetTransaction'

// ontrolador de transacciones
//  Maneja las peticiones HTTP y delega al use case correspondiente
export class TransactionController {
  constructor(
    private createTransactionUseCase: CreateTransaction,
    private getTransactionUseCase: GetTransaction
  ) {}

  async create(req: Request, res: Response): Promise<void> {
    try {
      const { userId, amount, description } = req.body

      // Validar request
      if (!userId || !amount || !description) {
        res.status(400).json({
          error: 'userId, amount y description son requeridos'
        })
        return
      }

      const result = await this.createTransactionUseCase.execute({
        userId,
        amount,
        description
      })

      res.status(201).json(result)
    } catch (error: any) {
      console.error('Error al crear transacción:', error)
      res.status(500).json({
        error: error.message || 'Error interno del servidor'
      })
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const id = req.params.id as string

      const transaction = await this.getTransactionUseCase.execute(id)

      res.status(200).json({
        id: transaction.id,
        userId: transaction.userId,
        amount: transaction.amount,
        description: transaction.description,
        status: transaction.status,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt
      })
    } catch (error: any) {
      console.error('Error al obtener transacción:', error)
      
      if (error.message.includes('no encontrada')) {
        res.status(404).json({ error: error.message })
      } else {
        res.status(500).json({ error: 'Error interno del servidor' })
      }
    }
  }
}