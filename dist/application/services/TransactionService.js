"use strict";
// src/application/services/TransactionService.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionService = void 0;
const CreateTransaction_1 = require("../../domain/use-cases/CreateTransaction");
const ProcessTransaction_1 = require("../../domain/use-cases/ProcessTransaction");
const GetTransaction_1 = require("../../domain/use-cases/GetTransaction");
//servicio de aplicación que coordina los use cases
class TransactionService {
    constructor(transactionRepository, messageQueue, storageService) {
        //inyectar dependencias en los use cases
        this.createTransaction = new CreateTransaction_1.CreateTransaction(transactionRepository, messageQueue);
        this.processTransaction = new ProcessTransaction_1.ProcessTransaction(transactionRepository, storageService);
        this.getTransaction = new GetTransaction_1.GetTransaction(transactionRepository);
    }
}
exports.TransactionService = TransactionService;
