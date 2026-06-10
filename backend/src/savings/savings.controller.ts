import { Controller, Get, Headers } from '@nestjs/common';
import { SavingsService } from './savings.service';
import { MonthlySavingsPoint, SavingsHistoryItem } from './savings.types';

const ANONYMOUS_USER_ID = '00000000-0000-0000-0000-000000000000';

@Controller('savings')
export class SavingsController {
  constructor(private readonly savings: SavingsService) {}

  @Get('history')
  getHistory(
    @Headers('x-session-id') sessionId: string,
  ): Promise<SavingsHistoryItem[]> {
    return this.savings.getHistory(sessionId || ANONYMOUS_USER_ID);
  }

  @Get('monthly')
  getMonthly(
    @Headers('x-session-id') sessionId: string,
  ): Promise<MonthlySavingsPoint[]> {
    return this.savings.getMonthly(sessionId || ANONYMOUS_USER_ID);
  }
}
