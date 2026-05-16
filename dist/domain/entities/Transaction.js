"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Transaction = exports.TransactionStatus = void 0;
const crypto_1 = require("crypto");
var TransactionStatus;
(function (TransactionStatus) {
    TransactionStatus["PENDING"] = "PENDING";
    TransactionStatus["APPROVED"] = "APPROVED";
    TransactionStatus["REJECTED"] = "REJECTED";
})(TransactionStatus || (exports.TransactionStatus = TransactionStatus = {}));
class Transaction {
    constructor(props) {
        this.props = props;
    }
    get id() {
        return this.props.id;
    }
    get userId() {
        return this.props.userId;
    }
    get amount() {
        return this.props.amount;
    }
    get description() {
        return this.props.description;
    }
    get status() {
        return this.props.status;
    }
    get createdAt() {
        return this.props.createdAt;
    }
    get updatedAt() {
        return this.props.updatedAt;
    }
    //Métodos del negocio
    approve() {
        if (this.props.status != TransactionStatus.PENDING) {
            throw new Error('Solo se pueden aprobar transacciones pendientes');
        }
        this.props.status = TransactionStatus.APPROVED;
        this.props.updatedAt = new Date();
    }
    reject() {
        if (this.props.status != TransactionStatus.PENDING) {
            throw new Error('Solo se pueden rechazar transacciones pendientes');
        }
        this.props.status = TransactionStatus.REJECTED;
        this.props.updatedAt = new Date();
    }
    //Factory method
    static create(userId, amount, description) {
        //Validaciones de negocio
        if (amount <= 0) {
            throw new Error('El monto debe ser mayor a 0');
        }
        if (!description || description.trim() == '') {
            throw new Error('La descripción es obligatoria');
        }
        return new Transaction({
            id: (0, crypto_1.randomUUID)(),
            userId,
            amount,
            description,
            status: TransactionStatus.PENDING,
            createdAt: new Date(),
            updatedAt: new Date()
        });
    }
    //Convertir a objeto plano (para la bd)
    toObject() {
        return { ...this.props };
    }
}
exports.Transaction = Transaction;
