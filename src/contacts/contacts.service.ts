import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Contact } from './entities/contact.entity';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { ContactQueryDto } from './dto/contact-query.dto';
import { UpdateNoteDto } from './dto/update-note.dto';

type PaginatedContacts = {
  data: Contact[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

@Injectable()
export class ContactsService {
  constructor(
    @InjectRepository(Contact)
    private readonly contactsRepository: Repository<Contact>,
  ) {}

  async create(createContactDto: CreateContactDto): Promise<Contact> {
    const contact = this.contactsRepository.create(createContactDto);
    return this.saveContact(contact);
  }

  async findAll(query: ContactQueryDto): Promise<PaginatedContacts> {
    return this.findWithFilters(query);
  }

  async findFavorites(query: ContactQueryDto): Promise<PaginatedContacts> {
    return this.findWithFilters({
      ...query,
      favorite: true,
    });
  }

  async findOne(id: number): Promise<Contact> {
    const contact = await this.contactsRepository.findOne({
      where: { id },
    });

    if (!contact) {
      throw new NotFoundException(`Contact with id ${id} not found`);
    }

    return contact;
  }

  async update(id: number, updateContactDto: UpdateContactDto): Promise<Contact> {
    const contact = await this.findOne(id);
    this.contactsRepository.merge(contact, updateContactDto);

    return this.saveContact(contact);
  }

  async updateFavorite(id: number, isFavorite: boolean): Promise<Contact> {
    const contact = await this.findOne(id);
    contact.isFavorite = isFavorite;

    return this.contactsRepository.save(contact);
  }

  async updateNote(
    id: number,
    updateNoteDto: UpdateNoteDto,
  ): Promise<Contact> {
    const contact = await this.findOne(id);
    contact.personalNote = updateNoteDto.personalNote ?? null;

    return this.contactsRepository.save(contact);
  }

  async getStats() {
    const [total, favorites, withNotes] = await Promise.all([
      this.contactsRepository.count(),
      this.contactsRepository.count({
        where: { isFavorite: true },
      }),
      this.contactsRepository
        .createQueryBuilder('contact')
        .where('contact.personalNote IS NOT NULL')
        .andWhere("contact.personalNote <> ''")
        .getCount(),
    ]);

    return {
      total_contacts: total,
      favorite_contacts: favorites,
      contacts_with_notes: withNotes,
    };
  }

  async remove(id: number): Promise<{ message: string }> {
    const result = await this.contactsRepository.delete(id);

    if (!result.affected) {
      throw new NotFoundException(`Contact with id ${id} not found`);
    }

    return {
      message: 'Contact deleted successfully',
    };
  }

  private async findWithFilters(
    query: ContactQueryDto,
  ): Promise<PaginatedContacts> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;
    const sortBy = query.sortBy ?? 'createdAt';
    const sortOrder = query.sortOrder ?? 'DESC';
    const sortColumns = {
      name: 'contact.name',
      email: 'contact.email',
      createdAt: 'contact.createdAt',
      updatedAt: 'contact.updatedAt',
    };
    const orderColumn = sortColumns[sortBy] ?? sortColumns.createdAt;

    const queryBuilder = this.contactsRepository.createQueryBuilder('contact');

    if (query.favorite !== undefined) {
      queryBuilder.andWhere('contact.isFavorite = :favorite', {
        favorite: query.favorite,
      });
    }

    const search = query.search?.trim();

    if (search) {
      queryBuilder.andWhere(
        '(contact.name ILIKE :search OR contact.email ILIKE :search OR contact.phone ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    const [data, total] = await queryBuilder
      .orderBy(orderColumn, sortOrder)
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  private async saveContact(contact: Contact): Promise<Contact> {
    try {
      return await this.contactsRepository.save(contact);
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        throw new ConflictException('A contact with this email already exists');
      }

      throw error;
    }
  }

  private isUniqueViolation(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === '23505'
    );
  }
}
