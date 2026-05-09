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
exports.CategoriesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const client_1 = require("@prisma/client");
const common_2 = require("@nestjs/common");
let CategoriesService = class CategoriesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto) {
        try {
            return await this.prisma.category.create({ data: dto });
        }
        catch (e) {
            if (e instanceof client_1.Prisma.PrismaClientKnownRequestError) {
                if (e.code === 'P2002') {
                    throw new common_2.ConflictException(`A category with this ${e.meta?.target?.join(', ')} already exists.`);
                }
            }
            throw e;
        }
    }
    async findAll(params) {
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
    async findOne(id) {
        const category = await this.prisma.category.findUnique({
            where: { id },
        });
        if (!category) {
            throw new common_2.NotFoundException(`Category ${id} not found.`);
        }
        return category;
    }
    async update(id, dto) {
        try {
            return await this.prisma.category.update({
                where: { id },
                data: dto,
            });
        }
        catch (e) {
            if (e instanceof client_1.Prisma.PrismaClientKnownRequestError) {
                if (e.code === 'P2002') {
                    throw new common_2.ConflictException(`A category with this ${e.meta?.target?.join(', ')} already exists.`);
                }
                if (e.code === 'P2025') {
                    throw new common_2.NotFoundException(`Category ${id} not found.`);
                }
            }
            throw e;
        }
    }
    async remove(id) {
        try {
            await this.prisma.category.delete({
                where: { id },
            });
        }
        catch (e) {
            if (e instanceof client_1.Prisma.PrismaClientKnownRequestError) {
                if (e.code === 'P2025') {
                    throw new common_2.NotFoundException(`Category ${id} not found.`);
                }
            }
            throw e;
        }
    }
};
exports.CategoriesService = CategoriesService;
exports.CategoriesService = CategoriesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CategoriesService);
//# sourceMappingURL=categories.service.js.map