import { Injectable } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { NotFoundException, ConflictException } from '@nestjs/common';

@Injectable()
export class CategoriesService {

    constructor(private readonly prisma: PrismaService) {}

    async create(dto: CreateCategoryDto) {
        try {
            return await this.prisma.category.create({ data: dto });
        } catch (e) {
            if (e instanceof Prisma.PrismaClientKnownRequestError) {
                if (e.code === 'P2002') {
                    throw new ConflictException(
                        `A category with this ${(e.meta?.target as string[])?.join(', ')} already exists.`,
                    );
                }
            }
            throw e;
        }
    }

    async findAll(params: { search?: string }) {
        return this.prisma.category.findMany({
            orderBy: { name: 'asc' },
            where: {
                name: {
                    contains: params.search,
                    mode: 'insensitive',
                },
            },
        });
    }   

    async findOne(id: string) {
        const category = await this.prisma.category.findUnique({
            where: { id },
        });
        if (!category) {
            throw new NotFoundException(`Category ${id} not found.`);
        }
        return category;
    }

    async update(id: string, dto: UpdateCategoryDto) {
        try {
            return await this.prisma.category.update({
                where: { id },
                data: dto,
            });
        } catch (e) {
            if (e instanceof Prisma.PrismaClientKnownRequestError) {
                if (e.code === 'P2002') {
                    throw new ConflictException(
                        `A category with this ${(e.meta?.target as string[])?.join(', ')} already exists.`,
                    );
                }
                if (e.code === 'P2025') {
                    throw new NotFoundException(`Category ${id} not found.`);
                }
            }
            throw e;
        }
    }

    async remove(id: string) {
        try {
            await this.prisma.category.delete({
                where: { id },
            });
        } catch (e) {
            if (e instanceof Prisma.PrismaClientKnownRequestError) {
                if (e.code === 'P2025') {
                    throw new NotFoundException(`Category ${id} not found.`);
                }
            }
            throw e;
        }
    }   
}
