import { Repository } from 'typeorm';
import { ClientsService } from './clients.service';
import { Client } from './entities/client.entity';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('ClientsService', () => {
  let service: ClientsService;

  const mockClient: Client = {
    id: 1,
    name: 'Test Company',
    siret: '12345678901234',
    address: '123 Test Street',
    email: 'test@company.com',
    phone: '+33123456789',
    createdAt: new Date(),
    updatedAt: new Date(),
    invoices: [],
  };

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  } as any;

  beforeEach(() => {
    service = new ClientsService(mockRepository);

    // Reset all mocks
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createClientDto: CreateClientDto = {
      name: 'New Company',
      siret: '98765432109876',
      address: '456 New Street',
      email: 'new@company.com',
      phone: '+33987654321',
    };

    it('should create a new client successfully', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockClient);
      mockRepository.save.mockResolvedValue(mockClient);

      const result = await service.create(createClientDto);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { siret: createClientDto.siret },
      });
      expect(mockRepository.create).toHaveBeenCalledWith(createClientDto);
      expect(mockRepository.save).toHaveBeenCalledWith(mockClient);
      expect(result).toEqual(mockClient);
    });

    it('should throw BadRequestException if client with same SIRET exists', async () => {
      mockRepository.findOne.mockResolvedValue(mockClient);

      await expect(service.create(createClientDto)).rejects.toThrow(BadRequestException);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { siret: createClientDto.siret },
      });
    });

    it('should create client without SIRET', async () => {
      const dtoWithoutSiret: CreateClientDto = {
        name: 'New Company',
        address: '456 New Street',
        email: 'new@company.com',
        phone: '+33987654321',
      };

      mockRepository.create.mockReturnValue(mockClient);
      mockRepository.save.mockResolvedValue(mockClient);

      const result = await service.create(dtoWithoutSiret);

      expect(mockRepository.findOne).not.toHaveBeenCalled();
      expect(mockRepository.create).toHaveBeenCalledWith(dtoWithoutSiret);
      expect(result).toEqual(mockClient);
    });
  });

  describe('findAll', () => {
    it('should return all clients ordered by name', async () => {
      const clients = [mockClient];
      mockRepository.find.mockResolvedValue(clients);

      const result = await service.findAll();

      expect(mockRepository.find).toHaveBeenCalledWith({
        order: { name: 'ASC' },
      });
      expect(result).toEqual(clients);
    });
  });

  describe('findOne', () => {
    it('should return a client by id with invoices relation', async () => {
      mockRepository.findOne.mockResolvedValue(mockClient);

      const result = await service.findOne(1);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['invoices'],
      });
      expect(result).toEqual(mockClient);
    });

    it('should throw NotFoundException if client not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    const updateClientDto: UpdateClientDto = {
      name: 'Updated Company',
      email: 'updated@company.com',
    };

    it('should update a client successfully', async () => {
      const updatedClient = { ...mockClient, ...updateClientDto };
      mockRepository.findOne.mockResolvedValue(mockClient);
      mockRepository.save.mockResolvedValue(updatedClient);

      const result = await service.update(1, updateClientDto);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['invoices'],
      });
      expect(mockRepository.save).toHaveBeenCalledWith(updatedClient);
      expect(result).toEqual(updatedClient);
    });
  });

  describe('remove', () => {
    it('should remove a client successfully', async () => {
      mockRepository.findOne.mockResolvedValue(mockClient);
      mockRepository.remove.mockResolvedValue(undefined);

      await service.remove(1);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['invoices'],
      });
      expect(mockRepository.remove).toHaveBeenCalledWith(mockClient);
    });
  });
});
