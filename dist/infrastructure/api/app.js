"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const transactionRoutes_1 = require("./routes/transactionRoutes");
const TransactionController_1 = require("./controllers/TransactionController");
function createApp(transactionService) {
    const app = (0, express_1.default)();
    app.use((0, cors_1.default)());
    app.use(express_1.default.json());
    app.get('/health', (req, res) => {
        res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });
    const transactionController = new TransactionController_1.TransactionController(transactionService.createTransaction, transactionService.getTransaction);
    app.use('/api', (0, transactionRoutes_1.createTransactionRoutes)(transactionController));
    app.use('*', (req, res) => {
        res.status(404).json({ error: 'Ruta no encontrada' });
    });
    return app;
}
