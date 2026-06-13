import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { EventsService } from './events.service';
import { IsString, Length } from 'class-validator';

class RecordEventDto {
  @IsString()
  @Length(1, 100)
  event_name: string;
}

@Controller('events')
export class EventsController {
  constructor(private readonly events: EventsService) {}

  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  record(@Body() dto: RecordEventDto): Promise<void> {
    return this.events.recordFeatureInterest(dto.event_name);
  }
}
