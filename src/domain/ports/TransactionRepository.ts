import { Transaction } from '../entities/Transaction'
//puerto(interface) para el repositorio de transacciones
export interface TransactionRepository {
  save(transaction: Transaction): Promise<void>
  //buscar una transacción por ID
  findById(id: string): Promise<Transaction | null>
  //actualizar una transacción existente
  update(transaction: Transaction): Promise<void>
}