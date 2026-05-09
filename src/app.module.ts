import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { MaterialsModule } from './materials/materials.module';
import { CategoriesModule } from './categories/categories.module';
import { StockModule } from './stock/stock.module';

@Module({
  imports: [PrismaModule, MaterialsModule, CategoriesModule, StockModule],
})
export class AppModule {}
