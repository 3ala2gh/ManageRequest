import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import DataInput from '../components/DataInput';
import { ResetPasswordRequestType } from '../Types/ResetPasswordRequestType';
import { ResetPasswordRequestSchema } from '../schema/ResetPasswordRequestSchema';
import { UseResetPasswordRequestForm } from '../Hooks/login/UseResetPasswordRequestForm';
import { Link } from 'react-router-dom';
import { Icons } from '../Svg/Icons';

const EmailResetPasswordRequest = () => {
    const { submitResetPasswordRequestForm, serverError } =
        UseResetPasswordRequestForm();
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ResetPasswordRequestType>({
        resolver: zodResolver(ResetPasswordRequestSchema),
    });

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
            <div className="max-w-md w-full">
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8">
                    {/* Back Link */}
                    <div className="mb-4">
                        <Link
                            to="/login"
                            className="flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors"
                        >
                            <span className="mr-2">
                                {' '}
                                <Icons.ArrowLeft />
                            </span>
                            Back to Login
                        </Link>
                    </div>

                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-semibold text-gray-900 mb-2">
                            Reset Password
                        </h1>
                        <p className="text-gray-500">
                            Insert your Email to reset your password
                        </p>
                    </div>

                    <form
                        className="space-y-5 text-left"
                        onSubmit={handleSubmit(submitResetPasswordRequestForm)}
                    >
                        <div>
                            <DataInput
                                errorMessage={
                                    errors.email
                                        ? errors.email.message
                                        : undefined
                                }
                                title="Email"
                                required={true}
                                {...register('email')}
                                type="text"
                                placeholder="Enter Email"
                            />
                        </div>

                        {serverError && (
                            <p className="text-red-500 text-sm text-center">
                                {serverError}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="w-full px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
                            disabled={isSubmitting}
                        >
                            Reset Password
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EmailResetPasswordRequest;
