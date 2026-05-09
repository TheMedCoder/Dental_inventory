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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StockController = void 0;
const common_1 = require("@nestjs/common");
const stock_service_1 = require("./stock.service");
const receive_stock_dto_1 = require("./dto/receive-stock.dto");
const dispense_stock_dto_1 = require("./dto/dispense-stock.dto");
let StockController = class StockController {
    stockService;
    constructor(stockService) {
        this.stockService = stockService;
    }
    receive(dto, userId) {
        if (!userId)
            throw new common_1.BadRequestException('x-user-id header required');
        return this.stockService.receive(dto, userId);
    }
    dispense(dto, userId) {
        if (!userId)
            throw new common_1.BadRequestException('x-user-id header required');
        return this.stockService.dispense(dto, userId);
    }
    batches(id) {
        return this.stockService.findBatchesForMaterial(id);
    }
    expiring() {
        return this.stockService.findExpiringSoon();
    }
    lowStock() {
        return this.stockService.findLowStock();
    }
};
exports.StockController = StockController;
__decorate([
    (0, common_1.Post)('stock/receive'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('x-user-id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [receive_stock_dto_1.ReceiveStockDto, String]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "receive", null);
__decorate([
    (0, common_1.Post)('stock/dispense'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('x-user-id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dispense_stock_dto_1.DispenseStockDto, String]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "dispense", null);
__decorate([
    (0, common_1.Get)('materials/:id/batches'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "batches", null);
__decorate([
    (0, common_1.Get)('alerts/expiring'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], StockController.prototype, "expiring", null);
__decorate([
    (0, common_1.Get)('alerts/low-stock'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], StockController.prototype, "lowStock", null);
exports.StockController = StockController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [stock_service_1.StockService])
], StockController);
//# sourceMappingURL=stock.controller.js.map