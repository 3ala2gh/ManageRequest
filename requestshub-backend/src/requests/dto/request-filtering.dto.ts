import { Transform, Type as TransformType } from 'class-transformer';
import {
    IsEnum,
    IsOptional,
    IsString,
    IsNumber,
    Min,
    IsIn,
} from 'class-validator';
import { Type, Priority } from '../../generated/prisma/enums';

export class RequestFilteringDto {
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
        typeof value === 'string' ? value.trim().toUpperCase() : value,
    )
    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim().toLowerCase() : value,
    )
    @IsIn(['newest', 'oldest'])
    sort?: 'newest' | 'oldest';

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
