import {
  Controller,
  Delete,
  Headers,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AccountService } from './account.service';

const ANONYMOUS_USER_ID = '00000000-0000-0000-0000-000000000000';

@Controller('account')
export class AccountController {
  constructor(private readonly account: AccountService) {}

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteAccount(@Headers('x-session-id') sessionId: string): Promise<void> {
    return this.account.deleteAccount(sessionId || ANONYMOUS_USER_ID);
  }
}
