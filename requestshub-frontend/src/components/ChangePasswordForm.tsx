import { ChangePasswordFields } from '../Types/ChangePasswordType';
import { changePasswordSchema } from '../schema/ChangePasswordSchema';
import { SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import DataInput from './DataInput';

type PasswordFormProps = {
    title: string;
    subtitle: string;
    submitText: string;
    onSubmit: SubmitHandler<ChangePasswordFields>;
    serverError?: string;
};

const ChangePasswordForm = ({
    title,
    subtitle,
    submitText,
    onSubmit,
    serverError,
}: PasswordFormProps) => {
    // const { submitChangePasswordForm, serverError } = UseChangePasswordForm();

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<ChangePasswordFields>({
        resolver: zodResolver(changePasswordSchema),
    });

    const password = watch('newPassword', '');

    const passwordChecks = {
        minLength: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        specialChar: /[^A-Za-z0-9]/.test(password),
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
            <div className="max-w-md w-full">
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8">
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-semibold text-gray-900 mb-2">
                            {title}
                        </h1>
                        <p className="text-gray-500">{subtitle}</p>
                    </div>

                    <form
                        className="space-y-5 text-left"
                        onSubmit={handleSubmit(onSubmit)}
                    >
                        <div>
                            <DataInput
                                errorMessage={
                                    errors.newPassword
                                        ? errors.newPassword.message
                                        : undefined
                                }
                                title="New Password"
                                required={true}
                                {...register('newPassword')}
                                type="password"
                                placeholder="Enter Password"
                            />
                        </div>

                        <div>
                            <DataInput
                                errorMessage={
                                    errors.confirmNewPassword
                                        ? errors.confirmNewPassword.message
                                        : undefined
                                }
                                title="Confirm Password"
                                required={true}
                                {...register('confirmNewPassword')}
                                type="password"
                                placeholder="Enter Password"
                            />
                        </div>

                        <div className="space-y-1 text-xs">
                            <p className="text-sm text-gray-500">
                                Password Criteria:
                            </p>
                            <ul>
                                <li className="flex items-center gap-2">
                                    <span
                                        className={
                                            passwordChecks.minLength
                                                ? 'text-green-600'
                                                : 'text-gray-500'
                                        }
                                    >
                                        ✓ 8 characters
                                    </span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span
                                        className={
                                            passwordChecks.uppercase
                                                ? 'text-green-600'
                                                : 'text-gray-500'
                                        }
                                    >
                                        ✓ 1 uppercase letter
                                    </span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span
                                        className={
                                            passwordChecks.lowercase
                                                ? 'text-green-600'
                                                : 'text-gray-500'
                                        }
                                    >
                                        ✓ 1 lowercase letter
                                    </span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span
                                        className={
                                            passwordChecks.number
                                                ? 'text-green-600'
                                                : 'text-gray-500'
                                        }
                                    >
                                        ✓ 1 number
                                    </span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span
                                        className={
                                            passwordChecks.specialChar
                                                ? 'text-green-600'
                                                : 'text-gray-500'
                                        }
                                    >
                                        ✓ 1 special character
                                    </span>
                                </li>
                            </ul>
                        </div>
                        {serverError && (
                            <p className="text-red-500 text-sm text-center">
                                {String(serverError)}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="w-full px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
                            disabled={isSubmitting}
                        >
                            {submitText}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ChangePasswordForm;
