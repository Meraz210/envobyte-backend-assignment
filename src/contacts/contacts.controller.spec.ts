import { Test, TestingModule } from '@nestjs/testing';

import { ContactsController } from './contacts.controller';
import { ContactsService } from './contacts.service';

describe('ContactsController', () => {
  let controller: ContactsController;
  let service: {
    create: jest.Mock;
    findAll: jest.Mock;
    findFavorites: jest.Mock;
    getStats: jest.Mock;
    findOne: jest.Mock;
    update: jest.Mock;
    updateFavorite: jest.Mock;
    updateNote: jest.Mock;
    remove: jest.Mock;
  };

  beforeEach(async () => {
    service = {
      create: jest.fn(),
      findAll: jest.fn(),
      findFavorites: jest.fn(),
      getStats: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      updateFavorite: jest.fn(),
      updateNote: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ContactsController],
      providers: [
        {
          provide: ContactsService,
          useValue: service,
        },
      ],
    }).compile();

    controller = module.get<ContactsController>(ContactsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('delegates favorites listing to the service', () => {
    const query = { page: 1, limit: 10 };

    controller.findFavorites(query);

    expect(service.findFavorites).toHaveBeenCalledWith(query);
  });

  it('delegates favorite updates to the service', () => {
    controller.updateFavorite(1, { isFavorite: true });

    expect(service.updateFavorite).toHaveBeenCalledWith(1, true);
  });

  it('delegates note updates to the service', () => {
    controller.updateNote(1, { personalNote: 'Call after office hours' });

    expect(service.updateNote).toHaveBeenCalledWith(1, {
      personalNote: 'Call after office hours',
    });
  });
});
