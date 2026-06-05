import { useState } from 'react';
import { createSettingFormDefaultValues } from '../constants/Setting/defaultSettingValues';
import useSettingForm from '../Hooks/Setting/useSettingForm';
import { useUser } from '../context/GetMeContext';
import { Icons } from '../Svg/Icons';
import DataInput from '../components/DataInput';
import { getInitialsName } from '../Hooks/common/GetInitialName';

const Settings = () => {
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const { user } = useUser();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const role = user?.role as any;
    const userName = user?.name;
    const userEmail = user?.email;
    const ClosePasswordForm = () => {
        setShowPasswordForm(false);
        reset(createSettingFormDefaultValues());
        clearErrors();
        clearFeedback();
    };
    const {
        register,
        handleSubmit,
        reset,
        clearErrors,
        formState: { errors },
        submitSettingForm,
        isSubmitting,
        serverError,
        successMessage,
        clearFeedback,
    } = useSettingForm({ onPasswordChangedSuccess: ClosePasswordForm });

    const handleToggle = () => {
        setShowPasswordForm((prev) => {
            if (prev) {
                // it was open → now closing
                reset(createSettingFormDefaultValues());
                clearErrors();
            }

            return !prev;
        });

        clearFeedback();
    };

    const accountType =
        role === 'CLIENT' ? 'Client Account' : 'Employee Account';

    const userId = user?.id;

    const initials = getInitialsName(userName ?? '');

    return (
        <main className="flex-1 overflow-auto text-left">
            <div className="max-w-4xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">
                        Settings
                    </h1>
                    <p className="text-gray-500">
                        Manage your account settings and preferences
                    </p>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                            {initials || 'U'}
                        </div>

                        <div className="flex flex-col items-start">
                            <h2 className="text-xl font-bold text-gray-900">
                                {userName || 'Unknown'}
                            </h2>
                            <p className="text-sm text-gray-500">
                                {userEmail || 'Unknown'}
                            </p>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mt-1">
                                {role}
                            </span>
                        </div>
                    </div>

                    <div className="border-t border-gray-200 pt-4">
                        <div className="grid grid-cols-2  gap-4">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Account Type
                                </p>
                                <p className="text-sm font-medium text-gray-900 mt-1">
                                    {accountType}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">User ID</p>
                                <p className="text-sm font-medium text-gray-900 mt-1">
                                    user-{userId}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-200">
                    <div className="p-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-xs font-semibold text-gray-600">
                                    <Icons.Lock />
                                </div>

                                <div className="flex flex-col items-start">
                                    <h3 className="font-semibold text-gray-900">
                                        Change Password
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        Update your account password
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={handleToggle}
                                className={`px-4 py-2 text-white rounded-lg transition-colors ${
                                    showPasswordForm
                                        ? 'bg-gray-600 hover:bg-gray-700'
                                        : 'bg-blue-600 hover:bg-blue-700'
                                }`}
                            >
                                {showPasswordForm ? 'Cancel' : 'Change'}
                            </button>
                        </div>

                        {showPasswordForm && (
                            <form
                                onSubmit={handleSubmit(submitSettingForm)}
                                className="mt-6 space-y-4 pt-6 border-t border-gray-200"
                            >
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Current Password
                                    </label>
                                    <DataInput
                                        {...register('currentPassword')}
                                        type="password"
                                        placeholder="Enter Current Password"
                                    />
                                    {errors.currentPassword?.message && (
                                        <p className="text-sm text-red-600 mt-1">
                                            {errors.currentPassword.message}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        New Password
                                    </label>
                                    <DataInput
                                        {...register('newPassword')}
                                        type="password"
                                        placeholder="Enter New Password"
                                    />
                                    {errors.newPassword?.message && (
                                        <p className="text-sm text-red-600 mt-1">
                                            {errors.newPassword.message}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Confirm Password
                                    </label>
                                    <DataInput
                                        {...register('confirmPassword')}
                                        type="password"
                                        placeholder="Enter Confirm Password"
                                    />
                                    {errors.confirmPassword?.message && (
                                        <p className="text-sm text-red-600 mt-1">
                                            {errors.confirmPassword.message}
                                        </p>
                                    )}
                                </div>

                                {serverError && (
                                    <p className="text-sm text-red-600">
                                        {serverError}
                                    </p>
                                )}

                                {successMessage && (
                                    <p className="text-sm text-green-600">
                                        {successMessage}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting
                                        ? 'Updating...'
                                        : 'Update Password'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
};

export default Settings;
