"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const connection_1 = require("./infrastructure/database/connection");
const MongoTransactionRepository_1 = require("./infrastructure/database/MongoTransactionRepository");
const InMemoryQueue_1 = require("./infrastructure/queue/InMemoryQueue");
const LocalStorageService_1 = require("./infrastructure/storage/LocalStorageService");
const TransactionService_1 = require("./application/services/TransactionService");
const TransactionProcessingHandler_1 = require("./infrastructure/queue/handlers/TransactionProcessingHandler");
const app_1 = require("./infrastructure/api/app");
dotenv_1.default.config();
const PORT = process.env.PORT || 3000;
async function main() {
    try {
        await (0, connection_1.connectDatabase)();
        const transactionRepository = new MongoTransactionRepository_1.MongoTransactionRepository();
        const messageQueue = new InMemoryQueue_1.InMemoryQueue();
        const storageService = new LocalStorageService_1.LocalStorageService('./receipts');
        //inicializamos el servicio de aplicación
        const transactionService = new TransactionService_1.TransactionService(transactionRepository, messageQueue, storageService);
        //registramos handlers de la cola
        const processingHandler = new TransactionProcessingHandler_1.TransactionProcessingHandler(transactionService.processTransaction);
        messageQueue.registerHandler('transaction-processing', (message) => {
            return processingHandler.handle(message);
        });
        const app = (0, app_1.createApp)(transactionService);
        app.listen(PORT, () => {
            console.log(`servidor escuchando en puerto ${PORT}`);
        });
    }
    catch (error) {
        console.error('error al iniciar la aplicación:', error);
        process.exit(1);
    }
}
process.on('unhandledRejection', (error) => {
    process.exit(1);
});
process.on('uncaughtException', (error) => {
    process.exit(1);
});
main();
