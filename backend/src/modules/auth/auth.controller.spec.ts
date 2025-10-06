import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { SignInDto } from './dto/signIn.dto';

const mockAuthService = {
  signIn: jest.fn(),
};

describe('AuthController', () => {
  let controller: AuthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('signIn', () => {
    it('should call authService.login with dto and return token', async () => {
      const signInDto: SignInDto = {
        email: 'jhondoe@email.com',
        password: 'JohnDoe@123',
      };

      const mockResponse = { acceess_token: 'jwt-token' };

      mockAuthService.signIn.mockResolvedValueOnce(mockResponse);

      const result = await controller.signIn(signInDto);

      expect(mockAuthService.signIn).toHaveBeenCalledWith(signInDto);
      expect(result).toEqual(mockResponse);
    });
  });
});
