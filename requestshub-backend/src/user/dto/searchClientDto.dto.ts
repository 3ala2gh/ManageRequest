import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';

export class searchClientDto {
    @IsString({ message: 'searchInput must be a string' })
    @IsOptional()
    @MaxLength(100, {
        message: 'searchInput must be at most 100 characters long',
    })
    searchInput!: string;

    @Type(() => Number)
    @IsNumber()
    @IsOptional()
    pageNumber!: number;

    @Type(() => Number)
    @IsNumber()
    @IsOptional()
    pageSize!: number;
}
