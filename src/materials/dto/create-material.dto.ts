import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  Min,
  Max,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateMaterialDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @IsString()
  @IsOptional()
  @MaxLength(200)
  nameAr?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  sku!: string;

  @IsString()
  @IsOptional()
  @MaxLength(128)
  barcode?: string;

  @IsUUID()
  categoryId!: string;

  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  lowStockThresholdPct?: number;

  @IsInt()
  @Min(1)
  @Max(60)
  @IsOptional()
  expiryWarningMonths?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  idealMonthlyQuantity?: number;
}