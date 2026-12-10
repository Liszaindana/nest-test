import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { BooksService } from './books.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';

interface AuthenticatedRequest {
  user: { id: string };
}

@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Post()
  @RequirePermissions({ action: 'create', subject: 'Book' })
  create(@Body() dto: CreateBookDto, @Req() request: AuthenticatedRequest) {
    return this.booksService.create(dto, request.user.id);
  }

  @Get()
  @RequirePermissions({ action: 'read', subject: 'Book' })
  findAll(@Req() request: AuthenticatedRequest) {
    return this.booksService.findAll(request.user.id);
  }

  @Get(':id')
  @RequirePermissions({ action: 'read', subject: 'Book' })
  findOne(@Param('id') id: string, @Req() request: AuthenticatedRequest) {
    return this.booksService.findOne(id, request.user.id);
  }

  @Patch(':id')
  @RequirePermissions({ action: 'update', subject: 'Book' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateBookDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.booksService.update(id, dto, request.user.id);
  }

  @Delete(':id')
  @RequirePermissions({ action: 'delete', subject: 'Book' })
  remove(@Param('id') id: string, @Req() request: AuthenticatedRequest) {
    return this.booksService.remove(id, request.user.id);
  }
}
