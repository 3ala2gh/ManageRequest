import { Transform, Type as TransformType } from 'class-transformer';
import { IsIn, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class RolesManagementFilterDto {
    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    search?: string;

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim().toUpperCase() : value,
    )
    @IsString()
    roleName?: string;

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
