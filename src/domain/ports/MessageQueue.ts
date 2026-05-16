//puerto(interface) para el sistema de mensajería
export interface MessageQueue {
  sendMessage(queueName: string, message: any): Promise<void>
}