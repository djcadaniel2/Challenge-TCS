"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalStorageService = void 0;
const fs_1 = require("fs");
const path_1 = require("path");
//  servicio de almacenamiento local
class LocalStorageService {
    constructor(storageDir = './receipts') {
        this.storageDir = storageDir;
    }
    async saveFile(filename, content) {
        // asegurar que el directorio existe
        await fs_1.promises.mkdir(this.storageDir, { recursive: true });
        // ruta completa del archivo
        const filepath = (0, path_1.join)(this.storageDir, filename);
        // guardar el archivo
        await fs_1.promises.writeFile(filepath, content, 'utf-8');
    }
}
exports.LocalStorageService = LocalStorageService;
