import {
    IsUUID,
    IsInt,
    Min,
    IsDateString,
    IsOptional,
    IsString,
    MaxLength,
    IsNotEmpty
} from 'class-validator';

export class DispenseStockDto {
  @IsUUID()
  batchId!: string;

  @IsInt()
  @Min(1)
  quantity!: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}