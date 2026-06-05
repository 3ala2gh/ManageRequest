import {
    IsNotEmpty,
    isString,
    IsString,
    Matches,
    MaxLength,
    MinLength,
} from 'class-validator';

export class editPasswordDto {
    @IsString()
    @IsNotEmpty({ message: 'Current password is required' })
    currentPassword!: string;

    @IsString()
    @IsNotEmpty({ message: 'New password is required' })
    @MinLength(8, {
        message: 'New password must be at least 8 characters long',
    })
    @MaxLength(24, {
        message: 'New Password max Length is 24 long',
    })
    @Matches(/[A-Z]/, {
        message: 'New password must contain at least one uppercase letter',
    })
    @Matches(/[a-z]/, {
        message: 'New password must contain at least one lowercase letter',
    })
    @Matches(/[0-9]/, {
        message: 'New password must contain at least one number',
    })
    @Matches(/[!@#$%^&*(),.?":{}|<>]/, {
        message: 'Password must contain at least one special character',
    })
    newPassword!: string;

    @IsString()
    @IsNotEmpty({ message: 'Confirm password is required' })
    confirmPassword!: string;
}
