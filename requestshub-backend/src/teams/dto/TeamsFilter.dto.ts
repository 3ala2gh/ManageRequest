import { Type as TransformType } from 'class-transformer';
import { IsIn, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class TeamsFilterDto {
    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @IsString()
    color?: string;

    @IsOptional()
    @IsString()
    icon?: string;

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

    @IsOptional()
    @IsString()
    @IsIn(['asc', 'desc'])
    sortDirection?: 'asc' | 'desc';
}
