import DataInput from '../components/DataInput';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { LoginFieldsType } from '../Types/LoginType';
import { loginSchema } from '../schema/LoginSchema';
import { UseLoginSubmitForm } from '../Hooks/login/UseLoginSubmitForm';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '../Hooks/useAuth';
import { Icons } from '../Svg/Icons';

const Login = () => {
    const navigate = useNavigate();
    const { submitForm, serverError } = UseLoginSubmitForm();
    const { role, accessToken } = useAuth();
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginFieldsType>({ resolver: zodResolver(loginSchema) });

    useEffect(() => {
        if (role && accessToken) {
            navigate('/', { replace: true });
        }
    }, [accessToken, navigate, role]);

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
            <div className="max-w-md w-full">
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8">
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-semibold text-gray-900 mb-2">
                            Login Portal
                        </h1>
                        <p className="text-gray-500">Sign in to your account</p>
                    </div>
                    {serverError && (
                        <p className="text-red-500 text-sm text-left mb-4 border-transparent shadow-md p-3 flex gap-2">
                            <Icons.AlertCircleIcon /> {serverError}
                        </p>
                    )}

                    <form
                        className="space-y-5 text-left"
                        onSubmit={handleSubmit(submitForm)}
                    >
                        <div>
                            <DataInput
                                errorMessage={
                                    errors.email
                                        ? errors.email.message
                                        : undefined
                                }
                                title="Email"
                                required={false}
                                {...register('email')}
                                type="text"
                                placeholder="Enter Email"
                            />
                        </div>
                        <div>
                            <div>
                                <DataInput
                                    errorMessage={
                                        errors.password
                                            ? errors.password.message
                                            : undefined
                                    }
                                    title="Password"
                                    required={false}
                                    {...register('password')}
                                    type="password"
                                    placeholder="Enter your password"
                                />
                            </div>
                            {/* Forgot password link */}
                            <div className="flex justify-end mt-2">
                                <Link
                                    to="/forgot-password"
                                    className="text-sm text-blue-600 hover:underline"
                                >
                                    Forgot password?
                                </Link>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
                            disabled={isSubmitting}
                        >
                            Sign In
                        </button>
                    </form>

                    <div className="mt-6 pt-6 border-t border-gray-200 text-left">
                        <p className="text-xs text-gray-600 font-medium mb-2">
                            Demo Accounts:
                        </p>
                        <div className="space-y-1 text-xs text-gray-500">
                            <p className="">
                                Super Admin: admin@example.com
                                <br /> Password: 12345678
                                <br /> Client: client@example.com
                                <br /> Password: 12345678
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
