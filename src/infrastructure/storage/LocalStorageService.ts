import { StorageService } from '@domain/ports/StorageService'
import { promises as fs } from 'fs'
import { join } from 'path'

//  servicio de almacenamiento local
 
export class LocalStorageService implements StorageService {
  private storageDir: string

  constructor(storageDir: string = './receipts') {
    this.storageDir = storageDir
  }

  async saveFile(filename: string, content: string): Promise<void> {
    // asegurar que el directorio existe
    await fs.mkdir(this.storageDir, { recursive: true })

    // ruta completa del archivo
    const filepath = join(this.storageDir, filename)

    // guardar el archivo
    await fs.writeFile(filepath, content, 'utf-8')
  }
}