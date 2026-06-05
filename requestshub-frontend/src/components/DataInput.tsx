import React, { useState } from 'react';
import InputError from './InputError';
import { Icons } from '../Svg/Icons';

type Props = {
    type: string;
    placeholder?: string;
    title?: string;
    required?: boolean;
    errorMessage?: string | undefined;
} & React.InputHTMLAttributes<HTMLInputElement>;

const DataInput = React.forwardRef<HTMLInputElement, Props>(
    ({ placeholder, type, title, required, errorMessage, ...rest }, ref) => {
        const [showPassword, setShowPassword] = useState(false);
        const isPasswordField = type === 'password';
        const inputType = isPasswordField
            ? showPassword
                ? 'text'
                : 'password'
            : type;

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            if (type === 'tel') {
                let value = e.target.value;

                // allow only digits and +
                value = value.replace(/[^\d+]/g, '');

                // ensure only ONE + and only at the start
                if (value.includes('+')) {
                    value = '+' + value.replace(/\+/g, '').replace(/^\+/, '');
                }

                e.target.value = value;
            }

            if (rest.onChange) {
                rest.onChange(e);
            }
        };
        return (
            <div className="flex flex-col">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    {title}{' '}
                    {required ? <span className="text-red-500">*</span> : ''}
                </label>

                <div className="relative mb-2">
                    <input
                        required={required}
                        ref={ref}
                        type={inputType}
                        placeholder={placeholder}
                        inputMode={type === 'tel' ? 'numeric' : undefined}
                        className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                            isPasswordField ? 'pr-11' : ''
                        }`}
                        {...rest}
                        onChange={handleChange}
                    />

                    {isPasswordField && (
                        <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                            aria-label={
                                showPassword ? 'Hide password' : 'Show password'
                            }
                        >
                            <span className="block w-5 h-5">
                                {showPassword ? (
                                    <Icons.hidePassword />
                                ) : (
                                    <Icons.EyeIcon />
                                )}
                            </span>
                        </button>
                    )}
                </div>

                {errorMessage ? <InputError text={errorMessage} /> : ''}
            </div>
        );
    },
);

export default DataInput;
