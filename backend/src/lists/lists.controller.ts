import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../common/types/authenticated-user';
import { ListsService } from './lists.service';
import { CreateListDto } from './dto/create-list.dto';
import { AddListItemDto } from './dto/add-list-item.dto';
import { UpdateListItemDto } from './dto/update-list-item.dto';
import { ListItem, ShoppingList } from './lists.types';

/** Todos os dados são escopados ao usuário autenticado (RF09/RN04). */
@Controller('lists')
@UseGuards(JwtAuthGuard)
export class ListsController {
  constructor(private readonly lists: ListsService) {}

  @Get()
  findAll(@CurrentUser() user: AuthenticatedUser): Promise<ShoppingList[]> {
    return this.lists.findAll(user.id);
  }

  @Post()
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateListDto,
  ): Promise<ShoppingList> {
    return this.lists.create(user.id, dto);
  }

  @Delete(':listId')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('listId') listId: string,
  ): Promise<void> {
    return this.lists.remove(user.id, listId);
  }

  @Get(':listId/items')
  getItems(
    @CurrentUser() user: AuthenticatedUser,
    @Param('listId') listId: string,
  ): Promise<ListItem[]> {
    return this.lists.getItems(user.id, listId);
  }

  @Post(':listId/items')
  addItem(
    @CurrentUser() user: AuthenticatedUser,
    @Param('listId') listId: string,
    @Body() dto: AddListItemDto,
  ): Promise<ListItem> {
    return this.lists.addItem(user.id, listId, dto);
  }

  @Patch(':listId/items/:itemId')
  updateItem(
    @CurrentUser() user: AuthenticatedUser,
    @Param('listId') listId: string,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateListItemDto,
  ): Promise<ListItem> {
    return this.lists.updateItem(user.id, listId, itemId, dto);
  }

  @Post(':listId/items/:itemId/swap')
  @HttpCode(HttpStatus.OK)
  swapItem(
    @CurrentUser() user: AuthenticatedUser,
    @Param('listId') listId: string,
    @Param('itemId') itemId: string,
  ): Promise<ListItem> {
    return this.lists.swapItem(user.id, listId, itemId);
  }

  @Delete(':listId/items/:itemId')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteItem(
    @CurrentUser() user: AuthenticatedUser,
    @Param('listId') listId: string,
    @Param('itemId') itemId: string,
  ): Promise<void> {
    return this.lists.deleteItem(user.id, listId, itemId);
  }
}
