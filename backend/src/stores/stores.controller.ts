import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../common/types/authenticated-user';
import { StoresService } from './stores.service';
import { CreateDealDto } from './dto/create-deal.dto';
import { CrowdsourcedDeal, MapMarker } from './stores.types';

@Controller()
export class StoresController {
  constructor(private readonly stores: StoresService) {}

  /** Público (RN07). */
  @Get('stores/map')
  getMap(): Promise<MapMarker[]> {
    return this.stores.getMapMarkers();
  }

  /** Público (RN07). */
  @Get('deals')
  listDeals(): Promise<CrowdsourcedDeal[]> {
    return this.stores.listDeals();
  }

  /** Requer autenticação (RF06). */
  @Post('deals')
  @UseGuards(JwtAuthGuard)
  createDeal(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateDealDto,
  ): Promise<CrowdsourcedDeal> {
    return this.stores.createDeal(user.id, dto);
  }
}
