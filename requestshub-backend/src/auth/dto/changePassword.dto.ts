import { Matches, MaxLength, MinLength } from 'class-validator';
import { ResetPasswordDto } from './ResetPassword.dto';

export class ChangePasswordDto {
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
    newPassword!: string;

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
    confirmNewPassword!: string;
}
