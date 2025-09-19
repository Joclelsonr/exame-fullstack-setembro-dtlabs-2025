import { IsEmail, IsString, IsOptional } from 'class-validator';
import { User } from '../entities/user.entity';

export class CreateUserDto extends User {
  @IsString()
  @IsOptional()
  declare name: string;

  @IsEmail()
  declare email: string;

  @IsString()
  declare password: string;
}
