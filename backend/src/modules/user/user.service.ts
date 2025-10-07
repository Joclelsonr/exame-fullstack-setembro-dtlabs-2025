/* eslint-disable @typescript-eslint/no-unused-vars */

import {
  Injectable,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { DbService } from '../db/db.service';
import { CreateUserDto } from './dto/create-user.dto';
import { ConfigService } from '@nestjs/config';
import { hashSync } from 'bcrypt';

import type { User } from './entities/user.entity';

@Injectable()
export class UserService {
  constructor(
    private readonly DBService: DbService,
    private readonly configService: ConfigService,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<Omit<User, 'password'>> {
    const existingUser = await this.findByEmail(createUserDto.email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    try {
      const salt = this.configService.get<string>('BCRYPT_SALT_ROUNDS');
      const hashedPassword = hashSync(
        createUserDto.password,
        parseInt(salt || '10'),
      );

      const userCreated = await this.DBService.user.create({
        data: {
          ...createUserDto,
          password: hashedPassword,
        },
      });

      const { password, ...userWithoutPassword } = userCreated;
      return userWithoutPassword;
    } catch (error) {
      throw new InternalServerErrorException('Failed to create user', {
        cause: error,
      });
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.DBService.user.findUnique({ where: { email } });
  }

  async findAll(): Promise<Omit<User, 'password'>[]> {
    const users = await this.DBService.user.findMany();
    return users.map(({ password, ...user }) => user);
  }
}
