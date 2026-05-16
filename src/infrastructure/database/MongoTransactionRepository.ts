import mongoose, { Schema, Document } from 'mongoose'
import { Transaction, TransactionProps, TransactionStatus } from '../../domain/entities/Transaction'
import { TransactionRepository } from '@domain/ports/TransactionRepository'

//  * Esquema de MongoDB para Transaction
interface TransactionDocument extends Document {
  id: string
  userId: string
  amount: number
  description: string
  status: TransactionStatus
  createdAt: Date
  updatedAt: Date
}

const transactionSchema = new Schema<TransactionDocument>({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  amount: { type: Number, required: true },
  description: { type: String, required: true },
  status: { 
    type: String, 
    enum: Object.values(TransactionStatus),
    required: true 
  },
  createdAt: { type: Date, required: true },
  updatedAt: { type: Date, required: true }
})

const TransactionModel = mongoose.model<TransactionDocument>('Transaction', transactionSchema)


//implementación de TransactionRepository usando MongoDB
//este adaptador traduce entre el Domain y MongoDB

export class MongoTransactionRepository implements TransactionRepository {
  
  async save(transaction: Transaction): Promise<void> {
    const data = transaction.toObject()
    
    const document = new TransactionModel({
      id: data.id,
      userId: data.userId,
      amount: data.amount,
      description: data.description,
      status: data.status,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt
    })

    await document.save()
  }

  async findById(id: string): Promise<Transaction | null> {
    const document = await TransactionModel.findOne({ id })

    if (!document) {
      return null
    }

    // convierte documento de mongo a entidad del domain
    return new Transaction({
      id: document.id,
      userId: document.userId,
      amount: document.amount,
      description: document.description,
      status: document.status,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt
    })
  }

  async update(transaction: Transaction): Promise<void> {
    const data = transaction.toObject()

    await TransactionModel.updateOne(
      { id: data.id },
      {
        $set: {
          status: data.status,
          updatedAt: data.updatedAt
        }
      }
    )
  }
}