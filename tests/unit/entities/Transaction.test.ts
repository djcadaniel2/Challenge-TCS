import { Transaction, TransactionStatus } from "../../../src/domain/entities/Transaction"

describe('Transaction Entity', () => {
  describe('create', () => {
    it('debe crear una transacción válida en estado PENDING', () => {
      
      const userId = 'user-123'
      const amount = 100.50
      const description = 'Pago de servicios'

      const transaction = Transaction.create(userId, amount, description)

      expect(transaction.userId).toBe(userId)
      expect(transaction.amount).toBe(amount)
      expect(transaction.description).toBe(description)
      expect(transaction.status).toBe(TransactionStatus.PENDING)
      expect(transaction.id).toBeDefined()
      expect(transaction.createdAt).toBeInstanceOf(Date)
      expect(transaction.updatedAt).toBeInstanceOf(Date)
    })

    it('debe lanzar error si el monto es 0 o negativo', () => {
      
      const userId = 'user-123'
      const description = 'Pago de servicios'

      expect(() => {
        Transaction.create(userId, 0, description)
      }).toThrow('El monto debe ser mayor a 0')

      expect(() => {
        Transaction.create(userId, -50, description)
      }).toThrow('El monto debe ser mayor a 0')
    })

    it('debe lanzar error si la descripción está vacía', () => {
      const userId = 'user-123'
      const amount = 100

      expect(() => {
        Transaction.create(userId, amount, '')
      }).toThrow('La descripción es obligatoria')

      expect(() => {
        Transaction.create(userId, amount, '   ')
      }).toThrow('La descripción es obligatoria')
    })
  })

  describe('approve', () => {
    it('debe cambiar el estado a APPROVED si está PENDING', () => {
      const transaction = Transaction.create('user-123', 100, 'Test')
      const initialUpdatedAt = transaction.updatedAt

      // esperar 10ms para que updatedAt cambie
      setTimeout(() => {}, 10)
      transaction.approve()

      expect(transaction.status).toBe(TransactionStatus.APPROVED)
      expect(transaction.updatedAt.getTime()).toBeGreaterThanOrEqual(initialUpdatedAt.getTime())
    })

    it('debe lanzar error si no está en estado PENDING', () => {
      const transaction = Transaction.create('user-123', 100, 'Test')
      transaction.approve()

      expect(() => {
        transaction.approve()
      }).toThrow('Solo se pueden aprobar transacciones pendientes')
    })
  })

  describe('reject', () => {
    it('debe cambiar el estado a REJECTED si está PENDING', () => {
      const transaction = Transaction.create('user-123', 100, 'Test')

      transaction.reject()

      expect(transaction.status).toBe(TransactionStatus.REJECTED)
    })

    it('debe lanzar error si no está en estado PENDING', () => {
      const transaction = Transaction.create('user-123', 100, 'Test')
      transaction.reject()

      expect(() => {
        transaction.reject()
      }).toThrow('Solo se pueden rechazar transacciones pendientes')
    })
  })

  describe('toObject', () => {
    it('debe convertir la transacción a objeto plano', () => {
      const transaction = Transaction.create('user-123', 100, 'Test')

      const obj = transaction.toObject()

      expect(obj).toHaveProperty('id')
      expect(obj).toHaveProperty('userId', 'user-123')
      expect(obj).toHaveProperty('amount', 100)
      expect(obj).toHaveProperty('description', 'Test')
      expect(obj).toHaveProperty('status', TransactionStatus.PENDING)
      expect(obj).toHaveProperty('createdAt')
      expect(obj).toHaveProperty('updatedAt')
    })
  })
})