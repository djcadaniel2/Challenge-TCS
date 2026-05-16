// src/application/services/TransactionService.ts

import { CreateTransaction } from '../../domain/use-cases/CreateTransaction'
import { ProcessTransaction } from '../../domain/use-cases/ProcessTransaction'
import { GetTransaction } from '../../domain/use-cases/GetTransaction'
import { TransactionRepository } from '@domain/ports/TransactionRepository'
import { MessageQueue } from '@domain/ports/MessageQueue'
import { StorageService } from '@domain/ports/StorageService'

//servicio de aplicación que coordina los use cases
export class TransactionService {
  public createTransaction: CreateTransaction
  public processTransaction: ProcessTransaction
  public getTransaction: GetTransaction

  constructor(
    transactionRepository: TransactionRepository,
    messageQueue: MessageQueue,
    storageService: StorageService
  ) {
    //inyectar dependencias en los use cases
    this.createTransaction = new CreateTransaction(
      transactionRepository,
      messageQueue
    )

    this.processTransaction = new ProcessTransaction(
      transactionRepository,
      storageService
    )

    this.getTransaction = new GetTransaction(
      transactionRepository
    )
  }
}