import { Type } from 'class-transformer';
import {
    IsDateString,
    IsIn,
    IsInt,
    IsOptional,
    IsString,
    Max,
    Min,
} from 'class-validator';

export class AuditLogFilterDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page = 1;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    pageSize = 10;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    actorId?: number;

    @IsOptional()
    @IsString()
    action?: string;

    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @IsString()
    itemType?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    itemId?: number;

    @IsOptional()
    @IsDateString()
    from?: string;

    @IsOptional()
    @IsDateString()
    to?: string;

    @IsOptional()
    @IsIn(['asc', 'desc'])
    sortDirection: 'asc' | 'desc' = 'desc';
}
