import { StockService } from './stock.service';
import { ReceiveStockDto } from './dto/receive-stock.dto';
import { DispenseStockDto } from './dto/dispense-stock.dto';
export declare class StockController {
    private readonly stockService;
    constructor(stockService: StockService);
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
    batches(id: string): import("@prisma/client").Prisma.PrismaPromise<{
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
    expiring(): Promise<({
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
    lowStock(): Promise<{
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
}
