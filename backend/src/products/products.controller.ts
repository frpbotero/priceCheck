import { Controller, Get, Param, Query } from '@nestjs/common';
import { ProductsService } from './products.service';
import { Product } from './products.types';
import { ListProductsQueryDto } from './dto/list-products-query.dto';

/** Catálogo é leitura pública (RN07) — sem JwtAuthGuard. */
@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  findAll(@Query() query: ListProductsQueryDto): Promise<Product[]> {
    return this.products.findAll(query);
  }

  @Get('barcode/:code')
  findByBarcode(@Param('code') code: string): Promise<Product> {
    return this.products.findByBarcode(code);
  }

  @Get(':id/deals')
  findDeals(@Param('id') id: string) {
    return this.products.findDeals(id);
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Product> {
    return this.products.findOne(id);
  }
}
