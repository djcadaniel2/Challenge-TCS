"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionController = void 0;
// ontrolador de transacciones
//  Maneja las peticiones HTTP y delega al use case correspondiente
class TransactionController {
    constructor(createTransactionUseCase, getTransactionUseCase) {
        this.createTransactionUseCase = createTransactionUseCase;
        this.getTransactionUseCase = getTransactionUseCase;
    }
    async create(req, res) {
        try {
            const { userId, amount, description } = req.body;
            // Validar request
            if (!userId || !amount || !description) {
                res.status(400).json({
                    error: 'userId, amount y description son requeridos'
                });
                return;
            }
            const result = await this.createTransactionUseCase.execute({
                userId,
                amount,
                description
            });
            res.status(201).json(result);
        }
        catch (error) {
            console.error('Error al crear transacción:', error);
            res.status(500).json({
                error: error.message || 'Error interno del servidor'
            });
        }
    }
    async getById(req, res) {
        try {
            const id = req.params.id;
            const transaction = await this.getTransactionUseCase.execute(id);
            res.status(200).json({
                id: transaction.id,
                userId: transaction.userId,
                amount: transaction.amount,
                description: transaction.description,
                status: transaction.status,
                createdAt: transaction.createdAt,
                updatedAt: transaction.updatedAt
            });
        }
        catch (error) {
            console.error('Error al obtener transacción:', error);
            if (error.message.includes('no encontrada')) {
                res.status(404).json({ error: error.message });
            }
            else {
                res.status(500).json({ error: 'Error interno del servidor' });
            }
        }
    }
}
exports.TransactionController = TransactionController;
