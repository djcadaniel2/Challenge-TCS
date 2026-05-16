"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProcessTransaction = void 0;
// Caso de Uso: Procesar una transacción
class ProcessTransaction {
    constructor(transactionRepository, storageService) {
        this.transactionRepository = transactionRepository;
        this.storageService = storageService;
    }
    async execute(transactionId) {
        //Obtener la transacción
        const transaction = await this.transactionRepository.findById(transactionId);
        if (!transaction) {
            throw new Error(`Transacción ${transactionId} no encontrada`);
        }
        // Simular análisis de fraude
        await this.simulateFraudAnalysis();
        // Decidir aprobación o rechazo
        const isApproved = this.shouldApprove(transaction);
        if (isApproved) {
            transaction.approve();
            //Generar recibo
            await this.generateReceipt(transaction);
        }
        else {
            transaction.reject();
        }
        //Actualizar en la BD
        await this.transactionRepository.update(transaction);
    }
    //  Simula un análisis de fraude
    async simulateFraudAnalysis() {
        return new Promise(resolve => setTimeout(resolve, 2000));
    }
    shouldApprove(transaction) {
        // Rechazar si el monto es mayor a 10,000
        if (transaction.amount > 10000) {
            return false;
        }
        // Rechazar si la descripción contiene palabras sospechosas
        const suspiciousWords = ['fraude', 'ilegal', 'lavado'];
        const description = transaction.description.toLowerCase();
        for (const word of suspiciousWords) {
            if (description.includes(word)) {
                return false;
            }
        }
        return true;
    }
    //  Genera un recibo en formato JSON
    async generateReceipt(transaction) {
        const receipt = {
            receiptId: `REC-${transaction.id}`,
            transactionId: transaction.id,
            userId: transaction.userId,
            amount: transaction.amount,
            description: transaction.description,
            status: transaction.status,
            processedAt: new Date().toISOString(),
            message: 'Transacción aprobada exitosamente'
        };
        const filename = `receipt-${transaction.id}.json`;
        const content = JSON.stringify(receipt, null, 2);
        await this.storageService.saveFile(filename, content);
    }
}
exports.ProcessTransaction = ProcessTransaction;
