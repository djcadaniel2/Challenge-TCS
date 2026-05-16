"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTransactionRoutes = createTransactionRoutes;
const express_1 = require("express");
function createTransactionRoutes(controller) {
    const router = (0, express_1.Router)();
    router.post('/transactions', (req, res) => controller.create(req, res));
    router.get('/transactions/:id', (req, res) => controller.getById(req, res));
    return router;
}
