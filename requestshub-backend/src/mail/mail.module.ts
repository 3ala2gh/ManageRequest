import { Global, Module } from '@nestjs/common';
import { MailService } from './mail.service';
import { MailController } from './mail.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Global()
@Module({
    controllers: [MailController],
    providers: [MailService],
    exports: [MailService],
    imports: [PrismaModule],
})
export class MailModule {}
