import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';

import { ContactsController } from '../src/contacts/contacts.controller';
import { ContactsService } from '../src/contacts/contacts.service';

describe('Contacts feature routes (e2e)', () => {
  let app: INestApplication;
  const contactsService = {
    findAll: jest.fn(),
    findFavorites: jest.fn(),
    getStats: jest.fn(),
    updateFavorite: jest.fn(),
    updateNote: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [ContactsController],
      providers: [
        {
          provide: ContactsService,
          useValue: contactsService,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    app.setGlobalPrefix('api');

    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('filters contacts by favorite and search', async () => {
    contactsService.findAll.mockResolvedValue({
      data: [],
      meta: {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
      },
    });

    await request(app.getHttpServer())
      .get('/api/contacts?favorite=1&search=john')
      .expect(200);

    expect(contactsService.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        favorite: true,
        search: 'john',
      }),
    );
  });

  it('marks a contact as favorite', async () => {
    contactsService.updateFavorite.mockResolvedValue({
      id: 1,
      isFavorite: true,
    });

    await request(app.getHttpServer()).post('/api/contacts/1/favorite').expect(201);

    expect(contactsService.updateFavorite).toHaveBeenCalledWith(1, true);
  });

  it('updates a personal note', async () => {
    contactsService.updateNote.mockResolvedValue({
      id: 1,
      personalNote: 'Follow up tomorrow',
    });

    await request(app.getHttpServer())
      .put('/api/contacts/1/note')
      .send({ personalNote: 'Follow up tomorrow' })
      .expect(200);

    expect(contactsService.updateNote).toHaveBeenCalledWith(1, {
      personalNote: 'Follow up tomorrow',
    });
  });
});
