import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../common/types/authenticated-user';
import { SavingsService } from './savings.service';
import { MonthlySavingsPoint, SavingsHistoryItem } from './savings.types';

@Controller('savings')
@UseGuards(JwtAuthGuard)
export class SavingsController {
  constructor(private readonly savings: SavingsService) {}

  @Get('history')
  getHistory(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<SavingsHistoryItem[]> {
    return this.savings.getHistory(user.id);
  }

  @Get('monthly')
  getMonthly(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<MonthlySavingsPoint[]> {
    return this.savings.getMonthly(user.id);
  }
}
