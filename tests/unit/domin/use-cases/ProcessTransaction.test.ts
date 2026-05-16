import { ProcessTransaction } from '../../../../src/domain/use-cases/ProcessTransaction'
import { Transaction, TransactionStatus } from '../../../../src/domain/entities/Transaction'
import { TransactionRepository } from '../../../../src/domain/ports/TransactionRepository'
import { StorageService } from '../../../../src/domain/ports/StorageService'

//  Mocks
class MockTransactionRepository implements TransactionRepository {
  private transactions: Map<string, Transaction> = new Map()

  async save(transaction: Transaction): Promise<void> {
    this.transactions.set(transaction.id, transaction)
  }

  async findById(id: string): Promise<Transaction | null> {
    return this.transactions.get(id) || null
  }

  async update(transaction: Transaction): Promise<void> {
    this.transactions.set(transaction.id, transaction)
  }

  addTransaction(transaction: Transaction): void {
    this.transactions.set(transaction.id, transaction)
  }
}

class MockStorageService implements StorageService {
  public savedFiles: Array<{ filename: string; content: string }> = []

  async saveFile(filename: string, content: string): Promise<void> {
    this.savedFiles.push({ filename, content })
  }
}

describe('ProcessTransaction Use Case', () => {
  let mockRepository: MockTransactionRepository
  let mockStorage: MockStorageService
  let useCase: ProcessTransaction

  beforeEach(() => {
    mockRepository = new MockTransactionRepository()
    mockStorage = new MockStorageService()
    useCase = new ProcessTransaction(mockRepository, mockStorage)
  })

  it('debe aprobar una transacción válida con monto bajo', async () => {
    const transaction = Transaction.create('user-123', 100, 'Compra normal')
    await mockRepository.save(transaction)

    await useCase.execute(transaction.id)

    const updated = await mockRepository.findById(transaction.id)
    expect(updated?.status).toBe(TransactionStatus.APPROVED)
  })

  it('debe rechazar transacciones con monto mayor a 10,000', async () => {
    const transaction = Transaction.create('user-123', 15000, 'Compra grande')
    await mockRepository.save(transaction)

    await useCase.execute(transaction.id)

    const updated = await mockRepository.findById(transaction.id)
    expect(updated?.status).toBe(TransactionStatus.REJECTED)
  })

  it('debe rechazar transacciones con palabras sospechosas', async () => {
    const transaction = Transaction.create('user-123', 100, 'Operación de fraude')
    await mockRepository.save(transaction)

    await useCase.execute(transaction.id)

    const updated = await mockRepository.findById(transaction.id)
    expect(updated?.status).toBe(TransactionStatus.REJECTED)
  })

  it('debe generar un recibo cuando se aprueba la transacción', async () => {
    const transaction = Transaction.create('user-123', 100, 'Compra legítima')
    await mockRepository.save(transaction)

    await useCase.execute(transaction.id)

    expect(mockStorage.savedFiles).toHaveLength(1)
    expect(mockStorage.savedFiles[0].filename).toContain(transaction.id)
    
    const content = JSON.parse(mockStorage.savedFiles[0].content)
    expect(content.transactionId).toBe(transaction.id)
    expect(content.status).toBe(TransactionStatus.APPROVED)
  })

  it('debe lanzar error si la transacción no existe', async () => {
    const fakeId = 'fake-transaction-id'

    await expect(useCase.execute(fakeId)).rejects.toThrow('no encontrada')
  })
})