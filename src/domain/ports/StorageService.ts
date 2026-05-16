//puerto(interface) para almacenamiento de archivos
export interface StorageService {
  saveFile(filename: string, content: string): Promise<void>
}