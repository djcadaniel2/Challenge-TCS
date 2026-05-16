"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetTransaction = void 0;
//caso de Uso:Obtener una transacción por ID
class GetTransaction {
    constructor(transactionRepository) {
        this.transactionRepository = transactionRepository;
    }
    async execute(transactionId) {
        const transaction = await this.transactionRepository.findById(transactionId);
        if (!transaction) {
            throw new Error(`Transacción ${transactionId} no encontrada`);
        }
        return transaction;
    }
}
exports.GetTransaction = GetTransaction;
