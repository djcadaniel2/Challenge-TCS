"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDatabase = connectDatabase;
exports.disconnectDatabase = disconnectDatabase;
const mongoose_1 = __importDefault(require("mongoose"));
//conexión a MongoDB
async function connectDatabase() {
    const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017/tcs_challenge';
    try {
        await mongoose_1.default.connect(mongoUrl);
        console.log('✅ Conectado a MongoDB');
    }
    catch (error) {
        console.error('❌ Error al conectar a MongoDB:', error);
        process.exit(1);
    }
}
async function disconnectDatabase() {
    await mongoose_1.default.disconnect();
    console.log('🔌 Desconectado de MongoDB');
}
