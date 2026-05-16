"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateTransaction = void 0;
const Transaction_1 = require("@domain/entities/Transaction");
class CreateTransaction {
    constructor(transactionRespository, messageQueue) {
        this.transactionRepository = transactionRespository,
            this.messageQueue = messageQueue;
    }
    async execute(input) {
        //creamos la entidad con validaciones de negocio
        const transaction = Transaction_1.Transaction.create(input.userId, input.amount, input.description);
        //persistimos en la base de datos
        await this.transactionRepository.save(transaction);
        //enviamos mensaje para procesamiento asíncrono
        await this.messageQueue.sendMessage('transaction-processing', {
            transactionId: transaction.id
        });
        return {
            transactionId: transaction.id,
            status: transaction.status,
            message: 'Transacción registrada exitosamente'
        };
    }
}
exports.CreateTransaction = CreateTransaction;
