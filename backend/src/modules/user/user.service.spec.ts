import {
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { UserService } from './user.service';
import { DbService } from '../db/db.service';

jest.mock('bcrypt', () => ({
  hashSync: jest.fn().mockReturnValue('hashed_password'),
}));

const mockDBService = {
  user: {
    create: jest.fn(),
    findUnique: jest.fn(),
  },
};

const mockConfigService = {
  get: jest.fn((key: string) => {
    if (key === 'BCRYPT_SALT_ROUNDS') return '10';
    return null;
  }),
};

describe('UserService', () => {
  let service: UserService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: DbService, useValue: mockDBService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<UserService>(UserService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createUserDto = {
      id: '123',
      name: 'John Doe',
      email: 'jhondoe@email.com',
      password: 'JohnDoe@123',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it('should throw ConflictException if user already exists', async () => {
      mockDBService.user.findUnique.mockResolvedValueOnce({
        id: '456',
        email: createUserDto.email,
        name: 'Existing User',
        password: 'hashed_password',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(service.create(createUserDto)).rejects.toThrow(
        ConflictException,
      );

      expect(mockDBService.user.findUnique).toHaveBeenCalledWith({
        where: { email: createUserDto.email },
      });
    });

    it('should create user successfully if email is unique', async () => {
      mockDBService.user.findUnique.mockResolvedValueOnce(null);

      mockDBService.user.create.mockResolvedValueOnce({
        ...createUserDto,
        password: 'hashed_password',
      });

      const result = await service.create(createUserDto);

      expect(result).toEqual({
        id: createUserDto.id,
        name: createUserDto.name,
        email: createUserDto.email,
        createdAt: createUserDto.createdAt,
        updatedAt: createUserDto.updatedAt,
      });

      expect(mockDBService.user.findUnique).toHaveBeenCalledWith({
        where: { email: createUserDto.email },
      });
      expect(mockDBService.user.create).toHaveBeenCalledWith({
        data: { ...createUserDto, password: 'hashed_password' },
      });
    });

    it('should throw InternalServerErrorException if DB create fails', async () => {
      mockDBService.user.findUnique.mockResolvedValueOnce(null);
      mockDBService.user.create.mockRejectedValueOnce(new Error('DB error'));

      await expect(service.create(createUserDto)).rejects.toThrow(
        InternalServerErrorException,
      );

      expect(mockDBService.user.create).toHaveBeenCalled();
    });
  });
});
