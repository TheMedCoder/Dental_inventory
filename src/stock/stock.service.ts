import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Prisma, MovementType } from '@prisma/client';
import { ReceiveStockDto } from './dto/receive-stock.dto';
import { DispenseStockDto } from './dto/dispense-stock.dto';
import { PrismaService } from '../../prisma/prisma.service';


@Injectable()
export class StockService {
  constructor(private readonly prisma: PrismaService) {}

  async receive(dto: ReceiveStockDto, userId: string) {
    const material = await this.prisma.material.findUnique({
      where: { id: dto.materialId },
    });
    if (!material) {
      throw new NotFoundException(`Material ${dto.materialId} not found.`);
    }

    const expiry = new Date(dto.expiryDate);
    const production = new Date(dto.productionDate);
    if (expiry <= production) {
      throw new BadRequestException(
        'Expiry date must be after production date.',
      );
    }
    if (expiry <= new Date()) {
      throw new BadRequestException(
        'Cannot receive stock that is already expired.',
      );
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
          type: MovementType.IN,
          quantity: dto.quantity,
          performedByUserId: userId,
          note: dto.note,
        },
      });

      return batch;
    });
  }

  async dispense(dto: DispenseStockDto, userId: string) {
    return this.prisma.$transaction(async (tx) => {
      const batch = await tx.stockBatch.findUnique({
        where: { id: dto.batchId },
      });
      if (!batch) {
        throw new NotFoundException(`Batch ${dto.batchId} not found.`);
      }
      if (batch.quantityOnHand < dto.quantity) {
        throw new BadRequestException(
          `Insufficient stock. Requested ${dto.quantity}, available ${batch.quantityOnHand}.`,
        );
      }
      if (batch.expiryDate <= new Date()) {
        throw new BadRequestException(
          'Cannot dispense expired stock. Use a write-off instead.',
        );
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
          type: MovementType.OUT,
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
    horizon.setMonth(horizon.getMonth() + 12); // up to 12 months out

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
        const totalOnHand = m.batches.reduce(
          (sum, b) => sum + b.quantityOnHand,
          0,
        );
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

  findBatchesForMaterial(materialId: string) {
    return this.prisma.stockBatch.findMany({
      where: { materialId, quantityOnHand: { gt: 0 } },
      orderBy: { expiryDate: 'asc' },
    });
  }
}