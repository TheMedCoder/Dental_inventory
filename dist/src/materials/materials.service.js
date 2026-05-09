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
exports.MaterialsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../prisma/prisma.service");
let MaterialsService = class MaterialsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto) {
        try {
            return await this.prisma.material.create({
                data: dto,
                include: { category: true },
            });
        }
        catch (e) {
            if (e instanceof client_1.Prisma.PrismaClientKnownRequestError) {
                if (e.code === 'P2002') {
                    throw new common_1.ConflictException(`A material with this ${e.meta?.target?.join(', ')} already exists.`);
                }
                if (e.code === 'P2003') {
                    throw new common_1.NotFoundException('The specified category does not exist.');
                }
            }
            throw e;
        }
    }
    async findAll(params) {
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
    async findOne(id) {
        const material = await this.prisma.material.findUnique({
            where: { id },
            include: { category: true },
        });
        if (!material) {
            throw new common_1.NotFoundException(`Material ${id} not found.`);
        }
        return material;
    }
    async update(id, dto) {
        await this.findOne(id);
        try {
            return await this.prisma.material.update({
                where: { id },
                data: dto,
                include: { category: true },
            });
        }
        catch (e) {
            if (e instanceof client_1.Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
                throw new common_1.ConflictException('Unique constraint violated.');
            }
            throw e;
        }
    }
    async remove(id) {
        await this.findOne(id);
        await this.prisma.material.delete({ where: { id } });
    }
};
exports.MaterialsService = MaterialsService;
exports.MaterialsService = MaterialsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MaterialsService);
//# sourceMappingURL=materials.service.js.map