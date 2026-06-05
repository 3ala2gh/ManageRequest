import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { MailModule } from '../mail/mail.module';
import { RolesModule } from '../roles/roles.module';
import { AuditLogModule } from '../audit-log/audit-log.module';

@Module({
  controllers: [UserController],
  imports: [PrismaModule, MailModule, RolesModule, AuditLogModule],
  providers: [UserService],
  exports: [UserService]
})
export class UserModule {}
