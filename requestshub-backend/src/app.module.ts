import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { LoggerMiddleware } from './logger/logger.middleware';
import { UserModule } from './user/user.module';
import { MailModule } from './mail/mail.module';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { JwtModule } from '@nestjs/jwt';
import { RequestsModule } from './requests/requests.module';
import { PagesModule } from './pages/pages.module';
import { TeamsModule } from './teams/teams.module';
import { PermissionsModule } from './permissions/permissions.module';
import { ChangePasswordModule } from './change-password/change-password.module';
import { RolesModule } from './roles/roles.module';
import { NotificationModule } from './notification/notification.module';
import { AuditLogModule } from './audit-log/audit-log.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { OpenAiModule } from './open-ai/open-ai.module';

@Module({
    imports: [
        PrismaModule,
        RequestsModule,
        UserModule,
        PagesModule,
        TeamsModule,
        RolesModule,
        MailModule,
        ThrottlerModule.forRoot([
            {
                ttl: 60_000,
                limit: 60,
            },
        ]),
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        AuthModule,
        JwtModule.register({
            global: true,
            secret: process.env.JWT_TOKEN_SECRET,
            signOptions: { expiresIn: '1h' },
        }),
        PermissionsModule,
        ChangePasswordModule,
        NotificationModule,
        AuditLogModule,
        OpenAiModule,
    ],
    controllers: [AppController],
    providers: [
        AppService,
        {
            provide: APP_GUARD,
            useClass: ThrottlerGuard,
        },
    ],
})
export class AppModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        consumer.apply(LoggerMiddleware).forRoutes('/*path');
    }
}
