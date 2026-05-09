import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMaterialDto } from './dto/create-material.dto';
import { UpdateMaterialDto } from './dto/update-material.dto';


@Injectable()
export class MaterialsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateMaterialDto) {
    try {
      return await this.prisma.material.create({
        data: dto,
        include: { category: true },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2002') {
          throw new ConflictException(
            `A material with this ${(e.meta?.target as string[])?.join(', ')} already exists.`,
          );
        }
        if (e.code === 'P2003') {
          throw new NotFoundException('The specified category does not exist.');
        }
      }
      throw e;
    }
  }

  async findAll(params: { categoryId?: string; search?: string }) {
    const { categoryId, search } = params;

    return this.prisma.material.findMany({
      where: {
        categoryId: categoryId,
        OR: search
          ? [
              { name: { contains: search, mode: 'insensitive' } },
              { sku: { contains: search, mode: 'insensitive' } },
              { barcode: { equals: search } },
            ]
          : undefined,
      },
      include: { category: true },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const material = await this.prisma.material.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!material) {
      throw new NotFoundException(`Material ${id} not found.`);
    }
    return material;
  }

  async update(id: string, dto: UpdateMaterialDto) {
    await this.findOne(id);
    try {
      return await this.prisma.material.update({
        where: { id },
        data: dto,
        include: { category: true },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('Unique constraint violated.');
      }
      throw e;
    }
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.material.delete({ where: { id } });
  }
}

