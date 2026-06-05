import {
    IsString,
    Length,
    Matches,
    MaxLength,
    MinLength,
} from 'class-validator';

export class ResetPasswordDto {
    @IsString()
    resetToken!: string;

    @Matches(/[A-Z]/, {
        message: 'Password must contain at least one uppercase letter',
    })
    @Matches(/[a-z]/, {
        message: 'Password must contain at least one lowercase letter',
    })
    @Matches(/\d/, {
        message: 'Password must contain at least one number',
    })
    @Matches(/[!@#$%^&*(),.?":{}|<>]/, {
        message: 'Password must contain at least one special character',
    })
    @Length(8, 24)
    newPassword!: string;

    @Matches(/[A-Z]/, {
        message: 'Password must contain at least one uppercase letter',
    })
    @Matches(/[a-z]/, {
        message: 'Password must contain at least one lowercase letter',
    })
    @Matches(/\d/, {
        message: 'Password must contain at least one number',
    })
    @Matches(/[!@#$%^&*(),.?":{}|<>]/, {
        message: 'Password must contain at least one special character',
    })
    @Length(8, 24)
    confirmNewPassword!: string;
}
