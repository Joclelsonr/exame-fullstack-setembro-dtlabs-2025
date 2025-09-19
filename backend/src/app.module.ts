import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { DbModule } from './modules/db/db.module';
import { UserModule } from './modules/user/user.module';

@Module({
  imports: [AuthModule, DbModule, UserModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
