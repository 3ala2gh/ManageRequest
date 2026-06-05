import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateClientDto } from './createClient.dto';

export class updateClientDto extends PartialType(
    OmitType(CreateClientDto, ['password'] as const),
) {}
