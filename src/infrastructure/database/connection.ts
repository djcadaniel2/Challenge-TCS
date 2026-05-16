import mongoose from 'mongoose'
//conexión a MongoDB
export async function connectDatabase(): Promise<void> {
  const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017/tcs_challenge'

  try {
    await mongoose.connect(mongoUrl)
    console.log('✅ Conectado a MongoDB')
  } catch (error) {
    console.error('❌ Error al conectar a MongoDB:', error)
    process.exit(1)
  }
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect()
  console.log('🔌 Desconectado de MongoDB')
}