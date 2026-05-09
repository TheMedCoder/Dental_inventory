import { PrismaService } from '../../prisma/prisma.service';
import { CreateMaterialDto } from './dto/create-material.dto';
import { UpdateMaterialDto } from './dto/update-material.dto';
export declare class MaterialsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(dto: CreateMaterialDto): Promise<{
        category: {
            name: string;
            nameAr: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
        };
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
    }>;
    findAll(params: {
        categoryId?: string;
        search?: string;
    }): Promise<({
        category: {
            name: string;
            nameAr: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
        };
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
    })[]>;
    findOne(id: string): Promise<{
        category: {
            name: string;
            nameAr: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
        };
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
    }>;
    update(id: string, dto: UpdateMaterialDto): Promise<{
        category: {
            name: string;
            nameAr: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
        };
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
    }>;
    remove(id: string): Promise<void>;
}
