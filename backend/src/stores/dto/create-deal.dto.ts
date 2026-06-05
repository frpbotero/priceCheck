import {
  IsOptional,
  IsNumber,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateDealDto {
  @IsString()
  productId: string;

  @IsString()
  storeId: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  badge?: string;
}
