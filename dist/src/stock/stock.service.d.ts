import { Prisma } from '@prisma/client';
import { ReceiveStockDto } from './dto/receive-stock.dto';
import { DispenseStockDto } from './dto/dispense-stock.dto';
import { PrismaService } from '../../prisma/prisma.service';
export declare class StockService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    receive(dto: ReceiveStockDto, userId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        materialId: string;
        batchNumber: string;
        lotNumber: string;
        productionDate: Date;
        expiryDate: Date;
        quantityOnHand: number;
        originalQuantity: number;
    }>;
    dispense(dto: DispenseStockDto, userId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        materialId: string;
        batchNumber: string;
        lotNumber: string;
        productionDate: Date;
        expiryDate: Date;
        quantityOnHand: number;
        originalQuantity: number;
    }>;
    findExpiringSoon(): Promise<({
        material: {
            name: string;
            nameAr: string | null;
            sku: string;
            barcode: string | null;
            categoryId: string;
            lowStockThresholdPct: number;
            expiryWarningMonths: number;
            idealMonthlyQuantity: number;
            id: string;
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        materialId: string;
        batchNumber: string;
        lotNumber: string;
        productionDate: Date;
        expiryDate: Date;
        quantityOnHand: number;
        originalQuantity: number;
    })[]>;
    findLowStock(): Promise<{
        material: {
            batches: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                materialId: string;
                batchNumber: string;
                lotNumber: string;
                productionDate: Date;
                expiryDate: Date;
                quantityOnHand: number;
                originalQuantity: number;
            }[];
        } & {
            name: string;
            nameAr: string | null;
            sku: string;
            barcode: string | null;
            categoryId: string;
            lowStockThresholdPct: number;
            expiryWarningMonths: number;
            idealMonthlyQuantity: number;
            id: string;
            createdAt: Date;
            updatedAt: Date;
        };
        totalOnHand: number;
        thresholdQty: number;
        isLow: boolean;
    }[]>;
    findBatchesForMaterial(materialId: string): Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        materialId: string;
        batchNumber: string;
        lotNumber: string;
        productionDate: Date;
        expiryDate: Date;
        quantityOnHand: number;
        originalQuantity: number;
    }[]>;
}
