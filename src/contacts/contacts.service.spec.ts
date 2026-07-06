import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

import { ContactsService } from './contacts.service';
import { Contact } from './entities/contact.entity';

describe('ContactsService', () => {
  let service: ContactsService;
  let repository: {
    count: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
    merge: jest.Mock;
    findOne: jest.Mock;
    delete: jest.Mock;
    createQueryBuilder: jest.Mock;
  };

  const contact: Contact = {
    id: 1,
    name: 'Meraz Ahasan',
    email: 'meraz@example.com',
    phone: '01700000000',
    isFavorite: false,
    personalNote: null,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  };

  beforeEach(async () => {
    repository = {
      count: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      merge: jest.fn(),
      findOne: jest.fn(),
      delete: jest.fn(),
      createQueryBuilder: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ContactsService,
        {
          provide: getRepositoryToken(Contact),
          useValue: repository,
        },
      ],
    }).compile();

    service = module.get<ContactsService>(ContactsService);
  });

  it('returns paginated contacts with favorite and search filters', async () => {
    const queryBuilder = {
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      getManyAndCount: jest.fn().mockResolvedValue([[contact], 1]),
    };

    repository.createQueryBuilder.mockReturnValue(queryBuilder);

    const result = await service.findAll({
      favorite: true,
      search: 'john',
      page: 2,
      limit: 5,
      sortBy: 'name',
      sortOrder: 'ASC',
    });

    expect(repository.createQueryBuilder).toHaveBeenCalledWith('contact');
    expect(queryBuilder.andWhere).toHaveBeenCalledWith(
      'contact.isFavorite = :favorite',
      { favorite: true },
    );
    expect(queryBuilder.andWhere).toHaveBeenCalledWith(
      '(contact.name ILIKE :search OR contact.email ILIKE :search OR contact.phone ILIKE :search)',
      { search: '%john%' },
    );
    expect(queryBuilder.orderBy).toHaveBeenCalledWith('contact.name', 'ASC');
    expect(queryBuilder.skip).toHaveBeenCalledWith(5);
    expect(queryBuilder.take).toHaveBeenCalledWith(5);
    expect(result).toEqual({
      data: [contact],
      meta: {
        page: 2,
        limit: 5,
        total: 1,
        totalPages: 1,
      },
    });
  });

  it('throws NotFoundException when a contact does not exist', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.findOne(999)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('updates favorite status through the repository', async () => {
    repository.findOne.mockResolvedValue({ ...contact });
    repository.save.mockImplementation((savedContact: Contact) =>
      Promise.resolve(savedContact),
    );

    const result = await service.updateFavorite(1, true);

    expect(repository.save).toHaveBeenCalledWith({
      ...contact,
      isFavorite: true,
    });
    expect(result.isFavorite).toBe(true);
  });

  it('returns contact stats', async () => {
    repository.count
      .mockResolvedValueOnce(10)
      .mockResolvedValueOnce(4);
    repository.createQueryBuilder.mockReturnValueOnce({
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getCount: jest.fn().mockResolvedValue(3),
    });

    await expect(service.getStats()).resolves.toEqual({
      total_contacts: 10,
      favorite_contacts: 4,
      contacts_with_notes: 3,
    });
  });
});
