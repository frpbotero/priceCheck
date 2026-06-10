import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ListsService } from './lists.service';
import { CreateListDto } from './dto/create-list.dto';
import { AddListItemDto } from './dto/add-list-item.dto';
import { UpdateListItemDto } from './dto/update-list-item.dto';
import { ListItem, ShoppingList } from './lists.types';

const ANONYMOUS_USER_ID = '00000000-0000-0000-0000-000000000000';

@Controller('lists')
export class ListsController {
  constructor(private readonly lists: ListsService) {}

  @Get()
  findAll(@Headers('x-session-id') sessionId: string): Promise<ShoppingList[]> {
    return this.lists.findAll(sessionId || ANONYMOUS_USER_ID);
  }

  @Post()
  create(
    @Headers('x-session-id') sessionId: string,
    @Body() dto: CreateListDto,
  ): Promise<ShoppingList> {
    return this.lists.create(sessionId || ANONYMOUS_USER_ID, dto);
  }

  @Delete(':listId')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Headers('x-session-id') sessionId: string,
    @Param('listId') listId: string,
  ): Promise<void> {
    return this.lists.remove(sessionId || ANONYMOUS_USER_ID, listId);
  }

  @Get(':listId/items')
  getItems(
    @Headers('x-session-id') sessionId: string,
    @Param('listId') listId: string,
  ): Promise<ListItem[]> {
    return this.lists.getItems(sessionId || ANONYMOUS_USER_ID, listId);
  }

  @Post(':listId/items')
  addItem(
    @Headers('x-session-id') sessionId: string,
    @Param('listId') listId: string,
    @Body() dto: AddListItemDto,
  ): Promise<ListItem> {
    return this.lists.addItem(sessionId || ANONYMOUS_USER_ID, listId, dto);
  }

  @Patch(':listId/items/:itemId')
  updateItem(
    @Headers('x-session-id') sessionId: string,
    @Param('listId') listId: string,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateListItemDto,
  ): Promise<ListItem> {
    return this.lists.updateItem(sessionId || ANONYMOUS_USER_ID, listId, itemId, dto);
  }

  @Post(':listId/items/:itemId/swap')
  @HttpCode(HttpStatus.OK)
  swapItem(
    @Headers('x-session-id') sessionId: string,
    @Param('listId') listId: string,
    @Param('itemId') itemId: string,
  ): Promise<ListItem> {
    return this.lists.swapItem(sessionId || ANONYMOUS_USER_ID, listId, itemId);
  }

  @Delete(':listId/items/:itemId')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteItem(
    @Headers('x-session-id') sessionId: string,
    @Param('listId') listId: string,
    @Param('itemId') itemId: string,
  ): Promise<void> {
    return this.lists.deleteItem(sessionId || ANONYMOUS_USER_ID, listId, itemId);
  }
}
