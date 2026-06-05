import { Global, Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UserModule } from '../user/user.module';
import { PermissionsModule } from '../permissions/permissions.module';
import { AuditLogModule } from '../audit-log/audit-log.module';
import { PassportModule } from '@nestjs/passport';
import { LocalStrategy } from './local.strategy';

@Global()
@Module({
    controllers: [AuthController],
    providers: [AuthService, LocalStrategy],
    imports: [
        UserModule,
        PermissionsModule,
        AuditLogModule,
        PassportModule.register({ defaultStrategy: 'local' }),
    ],
})
export class AuthModule {}
