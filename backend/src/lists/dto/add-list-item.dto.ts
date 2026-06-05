import {
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class AddListItemDto {
  @IsOptional()
  @IsString()
  productId?: string;

  @IsString()
  @MaxLength(120)
  name: string;

  @IsString()
  @MaxLength(60)
  size: string;

  @IsString()
  @MaxLength(60)
  category: string;

  @IsNumber()
  @Min(0)
  price: number;
}
