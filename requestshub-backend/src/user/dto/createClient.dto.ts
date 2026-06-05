import {
    ArrayNotEmpty,
    IsArray,
    IsBoolean,
    IsEmail,
    IsInt,
    IsOptional,
    IsString,
    Matches,
    MaxLength,
    Min,
    MinLength,
} from 'class-validator';

export class CreateClientDto {
    @IsString()
    name!: string;

    @IsEmail()
    email!: string;

    @IsString()
    @MaxLength(50, {
        message: 'Project name must be at most 50 characters long',
    })
    projectName!: string;

    @IsString()
    @IsOptional()
    phoneNumber!: string;

    // At least one uppercase
    @Matches(/[A-Z]/, {
        message: 'Password must contain at least one uppercase letter',
    })

    // Atleast one lowercase
    @Matches(/[a-z]/, {
        message: 'Password must contain at least one lowercase letter',
    })

    // At least one number
    @Matches(/\d/, {
        message: 'Password must contain at least one number',
    })

    // At least one symbol
    @Matches(/[!@#$%^&*(),.?":{}|<>]/, {
        message: 'Password must contain at least one special character',
    })

    //   Min 8 chars
    @MinLength(8)

    //   Max 24 chars
    @MaxLength(24)
    password!: string;

    @IsInt()
    teamId!: number;

    @IsArray()
    pages!: string[];

    @IsOptional()
    @IsString()
    morePages!: string;
}
