"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.MongoTransactionRepository = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const Transaction_1 = require("../../domain/entities/Transaction");
const transactionSchema = new mongoose_1.Schema({
    id: { type: String, required: true, unique: true },
    userId: { type: String, required: true },
    amount: { type: Number, required: true },
    description: { type: String, required: true },
    status: {
        type: String,
        enum: Object.values(Transaction_1.TransactionStatus),
        required: true
    },
    createdAt: { type: Date, required: true },
    updatedAt: { type: Date, required: true }
});
const TransactionModel = mongoose_1.default.model('Transaction', transactionSchema);
//implementación de TransactionRepository usando MongoDB
//este adaptador traduce entre el Domain y MongoDB
class MongoTransactionRepository {
    async save(transaction) {
        const data = transaction.toObject();
        const document = new TransactionModel({
            id: data.id,
            userId: data.userId,
            amount: data.amount,
            description: data.description,
            status: data.status,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt
        });
        await document.save();
    }
    async findById(id) {
        const document = await TransactionModel.findOne({ id });
        if (!document) {
            return null;
        }
        // convierte documento de mongo a entidad del domain
        return new Transaction_1.Transaction({
            id: document.id,
            userId: document.userId,
            amount: document.amount,
            description: document.description,
            status: document.status,
            createdAt: document.createdAt,
            updatedAt: document.updatedAt
        });
    }
    async update(transaction) {
        const data = transaction.toObject();
        await TransactionModel.updateOne({ id: data.id }, {
            $set: {
                status: data.status,
                updatedAt: data.updatedAt
            }
        });
    }
}
exports.MongoTransactionRepository = MongoTransactionRepository;
