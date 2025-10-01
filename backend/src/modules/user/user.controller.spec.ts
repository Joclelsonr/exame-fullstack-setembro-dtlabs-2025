import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from './user.service';

const mockUsersService = {
  create: jest.fn(),
};

describe('UserController', () => {
  let controller: UserController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        {
          provide: UserService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    controller = module.get<UserController>(UserController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should call usersService.create and return the result', async () => {
      const createUserDto = {
        id: '123',
        name: 'John Doe',
        email: 'jhondoe@email.com',
        password: 'JohnDoe@123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockResponse = {
        id: '123',
        email: createUserDto.email,
        name: createUserDto.name,
        createdAt: createUserDto.createdAt,
        updatedAt: createUserDto.updatedAt,
      };

      mockUsersService.create.mockResolvedValueOnce(mockResponse);

      const result = await controller.create(createUserDto);

      expect(mockUsersService.create).toHaveBeenCalledWith(createUserDto);
      expect(result).toEqual(mockResponse);
    });
  });
});
