import { Transform, Type as TransformType } from 'class-transformer';
import {
    IsEnum,
    IsIn,
    IsNumber,
    IsOptional,
    IsString,
    Min,
} from 'class-validator';
import { Priority, Type } from '../../generated/prisma/enums';

export class RequestDashboardFilteringDto {
    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim().toUpperCase() : value,
    )
    @IsEnum(Type)
    type?: Type;

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim().toUpperCase() : value,
    )
    @IsEnum(Priority)
    priority?: Priority;

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim().toLowerCase() : value,
    )
    @IsIn(['asc', 'desc'])
    sortDirection?: 'asc' | 'desc';

    @IsOptional()
    @TransformType(() => Number)
    @IsNumber()
    @Min(1)
    pageNumber?: number;

    @IsOptional()
    @TransformType(() => Number)
    @IsNumber()
    @Min(1)
    pageSize?: number;
}
