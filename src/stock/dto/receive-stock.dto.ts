import {
  IsUUID,
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  IsDateString,
  IsOptional,
  MaxLength,
  Max,
} from 'class-validator';

export class ReceiveStockDto {
  @IsUUID()
  @IsNotEmpty()
  materialId!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  batchNumber!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  lotNumber!: string;

  @IsDateString()
  productionDate!: string;

  @IsDateString()
  expiryDate!: string;

  @IsInt()
  @Min(1)
  quantity!: number;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  note?: string;
}
