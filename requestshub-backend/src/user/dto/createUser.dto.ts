import {
    ArrayNotEmpty,
    IsArray,
    IsEmail,
    IsInt,
    IsString,
    Min,
    Matches,
    MaxLength,
    MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { toNumberArray } from '../../requests/dto/create-request.dto';
export class CreateUserDto {
    constructor() {
        this.name = '';
        this.email = '';
        this.password = '';
        this.teamIds = [];
        this.roleId = 0;
        this.teamIds = [];
    }
    @IsString()
    @MaxLength(30, { message: 'Name must be at most 30 characters long' })
    name: string;

    @IsEmail()
    email: string;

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
    password: string;
    
    @IsArray()
    @ArrayNotEmpty()
    @IsInt({each:true})
    teamIds: number[];

    @IsInt()
    @Min(1)
    roleId: number;
}
