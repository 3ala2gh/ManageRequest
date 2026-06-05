import {
    IsString,
    IsNotEmpty,
    IsHexColor,
    MaxLength,
    MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateTeamDto {
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @IsNotEmpty({ message: 'please enter the name of POD' })
    @MinLength(3, { message: 'name must be at least 3 characters long' })
    @MaxLength(30, { message: 'name must be at most 50 characters long' })
    name!: string;

    @IsString()
    @IsNotEmpty()
    @IsHexColor({ message: 'color must be a valid hex code (e.g., #1a1a1a)' })
    color!: string;

    @IsString()
    @MaxLength(500, { message: 'icon must be at most 500 characters long' })
    @IsNotEmpty()
    icon!: string;
}
