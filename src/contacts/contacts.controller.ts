import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Put,
  ParseIntPipe,
} from '@nestjs/common';
import { ContactsService } from './contacts.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { ContactQueryDto } from './dto/contact-query.dto';
import { UpdateFavoriteDto } from './dto/update-favorite.dto';
import { UpdateNoteDto } from './dto/update-note.dto';

@Controller('contacts')
export class ContactsController {
  constructor(private readonly contactsService: ContactsService) {}

  @Post()
  create(@Body() createContactDto: CreateContactDto) {
    return this.contactsService.create(createContactDto);
  }

  @Get()
  findAll(@Query() query: ContactQueryDto) {
    return this.contactsService.findAll(query);
  }

  @Get('favorites')
  findFavorites(@Query() query: ContactQueryDto) {
    return this.contactsService.findFavorites(query);
  }

  @Get('stats')
  getStats() {
    return this.contactsService.getStats();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.contactsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateContactDto: UpdateContactDto,
  ) {
    return this.contactsService.update(id, updateContactDto);
  }

  @Post(':id/favorite')
  markFavorite(@Param('id', ParseIntPipe) id: number) {
    return this.contactsService.updateFavorite(id, true);
  }

  @Delete(':id/favorite')
  removeFavorite(@Param('id', ParseIntPipe) id: number) {
    return this.contactsService.updateFavorite(id, false);
  }

  @Patch(':id/favorite')
  updateFavorite(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateFavoriteDto: UpdateFavoriteDto,
  ) {
    return this.contactsService.updateFavorite(id, updateFavoriteDto.isFavorite);
  }

  @Put(':id/note')
  updateNote(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateNoteDto: UpdateNoteDto,
  ) {
    return this.contactsService.updateNote(id, updateNoteDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.contactsService.remove(id);
  }
}
