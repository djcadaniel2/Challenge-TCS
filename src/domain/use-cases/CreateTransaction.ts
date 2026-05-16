import { Transaction } from "@domain/entities/Transaction"
import { MessageQueue } from "@domain/ports/MessageQueue"
import { TransactionRepository } from "@domain/ports/TransactionRepository"

// Caso de uso: crear una tranasacción

export interface CreateTransactionInput {
  userId: string,
  amount: number,
  description: string
}

export interface CreateTransactionOutput {
  transactionId: string,
  status: string,
  message: string
}

export class CreateTransaction {
  private transactionRepository: TransactionRepository
  private messageQueue: MessageQueue
  constructor(transactionRespository: TransactionRepository, messageQueue: MessageQueue){
    this.transactionRepository= transactionRespository,
    this.messageQueue= messageQueue
  }

  async execute(input: CreateTransactionInput): Promise<CreateTransactionOutput>{
    //creamos la entidad con validaciones de negocio
    const transaction= Transaction.create(
      input.userId,
      input.amount,
      input.description
    )
    //persistimos en la base de datos
    await this.transactionRepository.save(transaction)
    //enviamos mensaje para procesamiento asíncrono
    await this.messageQueue.sendMessage('transaction-processing', {
      transactionId: transaction.id
    })

    return {
      transactionId: transaction.id,
      status: transaction.status,
      message: 'Transacción registrada exitosamente'
    }
  }
}