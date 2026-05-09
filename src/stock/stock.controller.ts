import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Headers,
  ParseUUIDPipe,
  BadRequestException,
} from '@nestjs/common';
import { StockService } from './stock.service';
import { ReceiveStockDto } from './dto/receive-stock.dto';
import { DispenseStockDto } from './dto/dispense-stock.dto';

@Controller()
export class StockController {
  constructor(private readonly stockService: StockService) {}

  @Post('stock/receive')
  receive(
    @Body() dto: ReceiveStockDto,
    @Headers('x-user-id') userId: string,
  ) {
    if (!userId) throw new BadRequestException('x-user-id header required');
    return this.stockService.receive(dto, userId);
  }

  @Post('stock/dispense')
  dispense(
    @Body() dto: DispenseStockDto,
    @Headers('x-user-id') userId: string,
  ) {
    if (!userId) throw new BadRequestException('x-user-id header required');
    return this.stockService.dispense(dto, userId);
  }

  @Get('materials/:id/batches')
  batches(@Param('id', ParseUUIDPipe) id: string) {
    return this.stockService.findBatchesForMaterial(id);
  }

  @Get('alerts/expiring')
  expiring() {
    return this.stockService.findExpiringSoon();
  }

  @Get('alerts/low-stock')
  lowStock() {
    return this.stockService.findLowStock();
  }
}