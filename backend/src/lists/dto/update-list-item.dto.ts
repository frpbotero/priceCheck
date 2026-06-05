import { IsBoolean } from 'class-validator';

export class UpdateListItemDto {
  @IsBoolean()
  checked: boolean;
}
