"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionProcessingHandler = void 0;
//handler que procesa los mensajes de la cola "transaction-processing"
class TransactionProcessingHandler {
    constructor(processTransactionUseCase) {
        this.processTransactionUseCase = processTransactionUseCase;
    }
    async handle(message) {
        const { transactionId } = message;
        console.log(`⚙️ Procesando transacción ${transactionId}...`);
        try {
            await this.processTransactionUseCase.execute(transactionId);
        }
        catch (error) {
            console.error(`error al procesar transacción ${transactionId}:`, error);
            throw error;
        }
    }
}
exports.TransactionProcessingHandler = TransactionProcessingHandler;
