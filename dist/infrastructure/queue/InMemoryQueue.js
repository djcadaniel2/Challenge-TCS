"use strict";
//cola de mensajes en memoria (para desarrollo local)
Object.defineProperty(exports, "__esModule", { value: true });
exports.InMemoryQueue = void 0;
class InMemoryQueue {
    constructor() {
        this.handlers = new Map();
    }
    // Enviar mensaje a una cola
    async sendMessage(queueName, message) {
        console.log(`📨 Mensaje enviado a cola "${queueName}":`, message);
        setImmediate(() => {
            this.processMessage(queueName, message);
        });
    }
    //  Registrar un handler para procesar mensajes de una cola
    registerHandler(queueName, handler) {
        if (!this.handlers.has(queueName)) {
            this.handlers.set(queueName, []);
        }
        this.handlers.get(queueName).push(handler);
        console.log(`✅ Handler registrado para cola "${queueName}"`);
    }
    //  procesar un mensaje (ejecutar los handlers registrados)
    async processMessage(queueName, message) {
        const handlers = this.handlers.get(queueName) || [];
        for (const handler of handlers) {
            try {
                await handler(message);
            }
            catch (error) {
                console.error(`❌ Error al procesar mensaje en cola "${queueName}":`, error);
            }
        }
    }
}
exports.InMemoryQueue = InMemoryQueue;
