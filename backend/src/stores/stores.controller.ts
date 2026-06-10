import { Body, Controller, Get, Headers, Post } from '@nestjs/common';
import { StoresService } from './stores.service';
import { CreateDealDto } from './dto/create-deal.dto';
import { CrowdsourcedDeal, MapMarker } from './stores.types';

const ANONYMOUS_USER_ID = '00000000-0000-0000-0000-000000000000';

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

  @Post('deals')
  createDeal(
    @Headers('x-session-id') sessionId: string,
    @Body() dto: CreateDealDto,
  ): Promise<CrowdsourcedDeal> {
    return this.stores.createDeal(sessionId || ANONYMOUS_USER_ID, dto);
  }
}
