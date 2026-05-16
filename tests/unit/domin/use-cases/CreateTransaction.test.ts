import { CreateTransaction } from '../../../../src/domain/use-cases/CreateTransaction'
import { TransactionRepository } from '../../../../src/domain/ports/TransactionRepository'
import { MessageQueue } from '../../../../src/domain/ports/MessageQueue'
import { Transaction, TransactionStatus } from '../../../../src/domain/entities/Transaction'

// mocks (simulaciones) de las dependencias
class MockTransactionRepository implements TransactionRepository {
  public savedTransactions: Transaction[] = []

  async save(transaction: Transaction): Promise<void> {
    this.savedTransactions.push(transaction)
  }

  async findById(id: string): Promise<Transaction | null> {
    return this.savedTransactions.find(t => t.id === id) || null
  }

  async update(transaction: Transaction): Promise<void> {
    const index = this.savedTransactions.findIndex(t => t.id === transaction.id)
    if (index !== -1) {
      this.savedTransactions[index] = transaction
    }
  }
}

class MockMessageQueue implements MessageQueue {
  public sentMessages: Array<{ queueName: string; message: any }> = []

  async sendMessage(queueName: string, message: any): Promise<void> {
    this.sentMessages.push({ queueName, message })
  }
}

describe('CreateTransaction Use Case', () => {
  let mockRepository: MockTransactionRepository
  let mockQueue: MockMessageQueue
  let useCase: CreateTransaction

  beforeEach(() => {
    mockRepository = new MockTransactionRepository()
    mockQueue = new MockMessageQueue()
    useCase = new CreateTransaction(mockRepository, mockQueue)
  })

  it('debe crear una transacción y guardarla en el repositorio', async () => {
    const input = {
      userId: 'user-123',
      amount: 500,
      description: 'Compra de producto'
    }

    const result = await useCase.execute(input)

    expect(result).toBeDefined()
    expect(result.transactionId).toBeDefined()
    expect(result.status).toBe(TransactionStatus.PENDING)
    expect(result.message).toContain('Transacción registrada exitosamente')

    expect(mockRepository.savedTransactions).toHaveLength(1)
    expect(mockRepository.savedTransactions[0].userId).toBe(input.userId)
    expect(mockRepository.savedTransactions[0].amount).toBe(input.amount)
  })

  it('debe enviar un mensaje a la cola de procesamiento', async () => {
    const input = {
      userId: 'user-123',
      amount: 500,
      description: 'Compra de producto'
    }

    const result = await useCase.execute(input)

    expect(mockQueue.sentMessages).toHaveLength(1)
    expect(mockQueue.sentMessages[0].queueName).toBe('transaction-processing')
    expect(mockQueue.sentMessages[0].message).toEqual({
      transactionId: result.transactionId
    })
  })

  it('debe lanzar error si el monto es inválido', async () => {
    const input = {
      userId: 'user-123',
      amount: -100,
      description: 'Compra inválida'
    }

    await expect(useCase.execute(input)).rejects.toThrow('El monto debe ser mayor a 0')

    expect(mockRepository.savedTransactions).toHaveLength(0)
    expect(mockQueue.sentMessages).toHaveLength(0)
  })

  it('debe lanzar error si la descripción está vacía', async () => {
    // Arrange
    const input = {
      userId: 'user-123',
      amount: 100,
      description: ''
    }

    await expect(useCase.execute(input)).rejects.toThrow('La descripción es obligatoria')
  })
})