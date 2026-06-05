import { IsInt, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateAuditLogDto {
    @IsOptional()
    @IsInt()
    actorId?: number;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    actorName?: string;

    @IsString()
    @MaxLength(80)
    action!: string;

    @IsString()
    @MaxLength(80)
    itemType!: string;

    @IsOptional()
    @IsInt()
    itemId?: number;

    @IsOptional()
    @IsString()
    @MaxLength(160)
    itemLabel?: string;
}
