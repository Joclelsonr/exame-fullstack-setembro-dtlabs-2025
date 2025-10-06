import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignInDto } from './dto/signIn.dto';
import { DbService } from '../db/db.service';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcrypt';

jest.mock('bcrypt', () => ({ compare: jest.fn() }));

const mockDBService = { user: { findUnique: jest.fn() } };

const mockJwtService = { sign: jest.fn() };

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: DbService, useValue: mockDBService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('signIn', () => {
    const signInDto: SignInDto = {
      email: 'jhondoe@email.com',
      password: 'JohnDoe@123',
    };

    const userMockFromDb = {
      id: '123',
      email: signInDto.email,
      password: 'hashed_password',
    };

    it('should throw UnauthorizedException if user not found', async () => {
      mockDBService.user.findUnique.mockResolvedValueOnce(null);

      await expect(service.signIn(signInDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException if password is invalid', async () => {
      mockDBService.user.findUnique.mockResolvedValueOnce(userMockFromDb);
      (compare as jest.Mock).mockResolvedValueOnce(false);

      await expect(service.signIn(signInDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should return access_token if credentials are valid', async () => {
      mockDBService.user.findUnique.mockResolvedValueOnce(userMockFromDb);
      (compare as jest.Mock).mockResolvedValueOnce(true);
      mockJwtService.sign.mockReturnValueOnce('mocked-token');

      const result = await service.signIn(signInDto);

      expect(mockDBService.user.findUnique).toHaveBeenCalledWith({
        where: { email: signInDto.email },
      });
      expect(compare).toHaveBeenCalledWith(
        signInDto.password,
        userMockFromDb.password,
      );
      expect(mockJwtService.sign).toHaveBeenCalledWith({
        sub: userMockFromDb.id,
        email: userMockFromDb.email,
      });
      expect(result).toEqual({ acceess_token: 'mocked-token' });
    });
  });
});
