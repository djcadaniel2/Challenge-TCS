import { TransactionRepository } from '@domain/ports/TransactionRepository'
import { Transaction } from '../entities/Transaction'

//caso de Uso:Obtener una transacción por ID

export class GetTransaction {
  constructor(private transactionRepository: TransactionRepository) {}

  async execute(transactionId: string): Promise<Transaction> {
    const transaction = await this.transactionRepository.findById(transactionId)
    
    if (!transaction) {
      throw new Error(`Transacción ${transactionId} no encontrada`)
    }

    return transaction
  }
}