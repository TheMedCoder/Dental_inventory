"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StockService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../prisma/prisma.service");
let StockService = class StockService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async receive(dto, userId) {
        const material = await this.prisma.material.findUnique({
            where: { id: dto.materialId },
        });
        if (!material) {
            throw new common_1.NotFoundException(`Material ${dto.materialId} not found.`);
        }
        const expiry = new Date(dto.expiryDate);
        const production = new Date(dto.productionDate);
        if (expiry <= production) {
            throw new common_1.BadRequestException('Expiry date must be after production date.');
        }
        if (expiry <= new Date()) {
            throw new common_1.BadRequestException('Cannot receive stock that is already expired.');
        }
        return this.prisma.$transaction(async (tx) => {
            const batch = await tx.stockBatch.create({
                data: {
                    materialId: dto.materialId,
                    batchNumber: dto.batchNumber,
                    lotNumber: dto.lotNumber,
                    productionDate: production,
                    expiryDate: expiry,
                    originalQuantity: dto.quantity,
                    quantityOnHand: dto.quantity,
                },
            });
            await tx.stockMovement.create({
                data: {
                    batchId: batch.id,
                    type: client_1.MovementType.IN,
                    quantity: dto.quantity,
                    performedByUserId: userId,
                    note: dto.note,
                },
            });
            return batch;
        });
    }
    async dispense(dto, userId) {
        return this.prisma.$transaction(async (tx) => {
            const batch = await tx.stockBatch.findUnique({
                where: { id: dto.batchId },
            });
            if (!batch) {
                throw new common_1.NotFoundException(`Batch ${dto.batchId} not found.`);
            }
            if (batch.quantityOnHand < dto.quantity) {
                throw new common_1.BadRequestException(`Insufficient stock. Requested ${dto.quantity}, available ${batch.quantityOnHand}.`);
            }
            if (batch.expiryDate <= new Date()) {
                throw new common_1.BadRequestException('Cannot dispense expired stock. Use a write-off instead.');
            }
            const updated = await tx.stockBatch.update({
                where: { id: dto.batchId },
                data: {
                    quantityOnHand: { decrement: dto.quantity },
                },
            });
            await tx.stockMovement.create({
                data: {
                    batchId: dto.batchId,
                    type: client_1.MovementType.OUT,
                    quantity: dto.quantity,
                    performedByUserId: userId,
                    note: dto.note,
                },
            });
            return updated;
        });
    }
    async findExpiringSoon() {
        const now = new Date();
        const horizon = new Date();
        horizon.setMonth(horizon.getMonth() + 12);
        const batches = await this.prisma.stockBatch.findMany({
            where: {
                quantityOnHand: { gt: 0 },
                expiryDate: { gte: now, lte: horizon },
            },
            include: { material: true },
            orderBy: { expiryDate: 'asc' },
        });
        return batches.filter((b) => {
            const months = b.material.expiryWarningMonths;
            const threshold = new Date();
            threshold.setMonth(threshold.getMonth() + months);
            return b.expiryDate <= threshold;
        });
    }
    async findLowStock() {
        const materials = await this.prisma.material.findMany({
            include: {
                batches: {
                    where: { quantityOnHand: { gt: 0 } },
                },
            },
        });
        return materials
            .map((m) => {
            const totalOnHand = m.batches.reduce((sum, b) => sum + b.quantityOnHand, 0);
            const ideal = m.idealMonthlyQuantity || 0;
            const thresholdQty = Math.ceil((ideal * m.lowStockThresholdPct) / 100);
            return {
                material: m,
                totalOnHand,
                thresholdQty,
                isLow: ideal > 0 && totalOnHand <= thresholdQty,
            };
        })
            .filter((row) => row.isLow);
    }
    findBatchesForMaterial(materialId) {
        return this.prisma.stockBatch.findMany({
            where: { materialId, quantityOnHand: { gt: 0 } },
            orderBy: { expiryDate: 'asc' },
        });
    }
};
exports.StockService = StockService;
exports.StockService = StockService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], StockService);
//# sourceMappingURL=stock.service.js.map