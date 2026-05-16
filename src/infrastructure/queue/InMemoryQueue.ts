//cola de mensajes en memoria (para desarrollo local)

import { MessageQueue } from "@domain/ports/MessageQueue"

type MessageHandler = (message: any) => Promise<void>

export class InMemoryQueue implements MessageQueue {
  private handlers: Map<string, MessageHandler[]> = new Map()

  // Enviar mensaje a una cola
  async sendMessage(queueName: string, message: any): Promise<void> {
    console.log(`📨 Mensaje enviado a cola "${queueName}":`, message)

    setImmediate(() => {
      this.processMessage(queueName, message)
    })
  }

  //  Registrar un handler para procesar mensajes de una cola
  registerHandler(queueName: string, handler: MessageHandler): void {
    if (!this.handlers.has(queueName)) {
      this.handlers.set(queueName, [])
    }
    this.handlers.get(queueName)!.push(handler)
    console.log(`✅ Handler registrado para cola "${queueName}"`)
  }

  
  //  procesar un mensaje (ejecutar los handlers registrados)
  
  private async processMessage(queueName: string, message: any): Promise<void> {
    const handlers = this.handlers.get(queueName) || []

    for (const handler of handlers) {
      try {
        await handler(message)
      } catch (error) {
        console.error(`❌ Error al procesar mensaje en cola "${queueName}":`, error)
      }
    }
  }
}