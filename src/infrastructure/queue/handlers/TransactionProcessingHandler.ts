import { ProcessTransaction } from '../../../domain/use-cases/ProcessTransaction'


//handler que procesa los mensajes de la cola "transaction-processing"
export class TransactionProcessingHandler {
  constructor(private processTransactionUseCase: ProcessTransaction) {}

  async handle(message: any): Promise<void> {
    const { transactionId } = message

    console.log(`⚙️ Procesando transacción ${transactionId}...`)

    try {
      await this.processTransactionUseCase.execute(transactionId)
    } catch (error) {
      console.error(`error al procesar transacción ${transactionId}:`, error)
      throw error
    }
  }
}