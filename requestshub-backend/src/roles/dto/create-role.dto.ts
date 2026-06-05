import { Transform } from 'class-transformer';
import {
    ArrayNotEmpty,
    IsArray,
    IsInt,
    IsString,
    MaxLength,
    Min,
} from 'class-validator';

export class CreateRoleDto {
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim().toUpperCase() : value,
    )
    @IsString()
    @MaxLength(100)
    roleName!: string;

    @IsArray()
    @ArrayNotEmpty()
    @IsInt({ each: true })
    @Min(1, { each: true })
    permissionIds!: number[];
}
