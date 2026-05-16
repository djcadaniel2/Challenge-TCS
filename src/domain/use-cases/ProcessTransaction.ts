import { StorageService } from '@domain/ports/StorageService'
import { Transaction, TransactionStatus } from '../entities/Transaction'
import { TransactionRepository } from '../ports/TransactionRepository'

// Caso de Uso: Procesar una transacción
export class ProcessTransaction {
  constructor(
    private transactionRepository: TransactionRepository,
    private storageService: StorageService
  ) {}

  async execute(transactionId: string): Promise<void> {
    //Obtener la transacción
    const transaction = await this.transactionRepository.findById(transactionId)
    
    if (!transaction) {
      throw new Error(`Transacción ${transactionId} no encontrada`)
    }

    // Simular análisis de fraude
    await this.simulateFraudAnalysis()

    // Decidir aprobación o rechazo
    const isApproved = this.shouldApprove(transaction)

    if (isApproved) {
      transaction.approve()
      
      //Generar recibo
      await this.generateReceipt(transaction)
    } else {
      transaction.reject()
    }

    //Actualizar en la BD
    await this.transactionRepository.update(transaction)
  }
  
  //  Simula un análisis de fraude
  private async simulateFraudAnalysis(): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, 2000))
  }

  private shouldApprove(transaction: Transaction): boolean {
    // Rechazar si el monto es mayor a 10,000
    if (transaction.amount > 10000) {
      return false
    }

    // Rechazar si la descripción contiene palabras sospechosas
    const suspiciousWords = ['fraude', 'ilegal', 'lavado']
    const description = transaction.description.toLowerCase()
    
    for (const word of suspiciousWords) {
      if (description.includes(word)) {
        return false
      }
    }

    return true
  }

  //  Genera un recibo en formato JSON
  private async generateReceipt(transaction: Transaction): Promise<void> {
    const receipt = {
      receiptId: `REC-${transaction.id}`,
      transactionId: transaction.id,
      userId: transaction.userId,
      amount: transaction.amount,
      description: transaction.description,
      status: transaction.status,
      processedAt: new Date().toISOString(),
      message: 'Transacción aprobada exitosamente'
    }

    const filename = `receipt-${transaction.id}.json`
    const content = JSON.stringify(receipt, null, 2)

    await this.storageService.saveFile(filename, content)
  }
}