import { randomUUID } from 'crypto'

export enum TransactionStatus {
  PENDING= 'PENDING',
  APPROVED= 'APPROVED',
  REJECTED= 'REJECTED'
}

export interface TransactionProps {
  id: string,
  userId: string,
  amount: number,
  description: string,
  status: TransactionStatus,
  createdAt: Date,
  updatedAt: Date
}

export class Transaction {
  private props: TransactionProps

  constructor(props: TransactionProps){
    this.props = props
  }

  get id(): string{
    return this.props.id
  }

  get userId():string{
    return this.props.userId
  }

  get amount():number{
    return this.props.amount
  }

  get description():string {
    return this.props.description
  }

  get status(): TransactionStatus {
    return this.props.status
  }

  get createdAt(): Date{
    return this.props.createdAt
  }

  get updatedAt(): Date{
    return this.props.updatedAt
  }

  //Métodos del negocio

  approve():void {
    if(this.props.status != TransactionStatus.PENDING){
      throw new Error('Solo se pueden aprobar transacciones pendientes')
    }
    this.props.status = TransactionStatus.APPROVED
    this.props.updatedAt = new Date()
  }

  reject(): void {
    if(this.props.status != TransactionStatus.PENDING){
      throw new Error('Solo se pueden rechazar transacciones pendientes')
    }
    this.props.status = TransactionStatus.REJECTED
    this.props.updatedAt = new Date()
  }

  //Factory method
  static create(userId: string, amount:number, description:string): Transaction{
    //Validaciones de negocio
    if(amount <=0){
      throw new Error('El monto debe ser mayor a 0')
    }
    if(!description || description.trim() == ''){
      throw new Error('La descripción es obligatoria')
    }

    return new Transaction({
      id: randomUUID(),
      userId,
      amount,
      description,
      status: TransactionStatus.PENDING,
      createdAt: new Date(),
      updatedAt: new Date()
    })
  }

  //Convertir a objeto plano (para la bd)
  toObject(): TransactionProps{
    return {...this.props}
  }
}