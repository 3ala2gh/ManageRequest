import DataInput from '../components/DataInput';
import BackArrow from '../components/svg/BackArrow';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTeams } from '../Hooks/useTeams';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    CreateUserSchema,
    UserFormData,
} from '../schema/user/CreateUser.schema';
import RolesDropDown from '../components/SharedComponents/RolesDropDown';
import RolesUI from '../Hooks/RoleHook/RoleUi';
import { FiChevronDown } from 'react-icons/fi';
import { useCreateUser } from '../Hooks/Users/UseCreateUser';
import { UseGetRole } from '../Hooks/Users/UseGetRole';
import TeamsMultiSelect from '../components/UsersPageComponents/TeamsMultiSelect';
export function UserRegistrationPage() {
    const { data: teams } = useTeams();
    const [successMessage, setSuccessMessage] = useState<string>();
    const [globalError, setGlobalError] = useState<string>();

    const { roleOptions } = UseGetRole();

    const {
        handleSubmit,
        register,
        control,
        formState: { errors },
        reset,
    } = useForm<UserFormData>({
        defaultValues: {
            email: '',
            name: '',
            password: '',
            teamIds: [],
            roleId: undefined,
        },
        resolver: zodResolver(CreateUserSchema),
    });
    const mutate = useCreateUser(reset, setGlobalError, setSuccessMessage);

    const onSubmit = (data: UserFormData) => {
        mutate.mutate(data);
    };

    return (
        <div>
            <div className="mb-8 text-left">
                <Link
                    className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
                    to="/users-management"
                >
                    <BackArrow />
                    Back to User Management
                </Link>

                <h1 className="text-3xl font-semibold text-gray-900">
                    Create New User
                </h1>

                <p className="text-gray-500 mt-1">
                    Add a new User to the portal
                </p>
            </div>

            {globalError && (
                <div className="mb-4 text-red-600 text-sm">{globalError}</div>
            )}

            {successMessage && (
                <div className="mb-4 text-green-600 text-sm">
                    {successMessage}
                </div>
            )}

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-6 text-left"
            >
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">
                        User Details
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <DataInput
                            errorMessage={errors.name?.message}
                            title="User's Name"
                            {...register('name')}
                            type="text"
                            placeholder="Enter user name"
                        />

                        <DataInput
                            errorMessage={errors.email?.message}
                            title="Email"
                            {...register('email')}
                            type="text"
                            placeholder="user@example.com"
                        />

                        <DataInput
                            errorMessage={errors.password?.message}
                            title="Password"
                            {...register('password')}
                            type="password"
                            placeholder="Enter password"
                        />
                        <div className="flex flex-col gap-2 w-full">
                            <label className="text-sm font-medium text-gray-700">
                                Role
                            </label>

                            <Controller
                                control={control}
                                name="roleId"
                                render={({ field }) => {
                                    const selectedRole = roleOptions.find(
                                        (r) => r.id === field.value,
                                    );

                                    const roleStyle = RolesUI(
                                        selectedRole?.roleName,
                                    );

                                    return (
                                        <>
                                            <div
                                                className={`
                        relative flex items-center w-full rounded-xl border px-3 py-2.5
                        transition-all duration-200
                        ${roleStyle.wrapper}
                        border-gray-200
                        hover:border-gray-300
                        focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100
                    `}
                                            >
                                                {/* colored dot */}
                                                <span
                                                    className={`mr-2 h-2.5 w-2.5 rounded-full ${roleStyle.dot}`}
                                                />

                                                <RolesDropDown
                                                    role={field.value}
                                                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                                    onChange={(e: any) =>
                                                        field.onChange(
                                                            Number(
                                                                e.target.value,
                                                            ) || undefined,
                                                        )
                                                    }
                                                    disabled={false}
                                                    roleOptions={roleOptions}
                                                />

                                                <FiChevronDown className="pointer-events-none absolute right-3 text-gray-400 text-sm" />
                                            </div>
                                            <div>
                                                {errors.roleId?.message && (
                                                    <p className="text-sm text-red-600">
                                                        {errors.roleId.message}
                                                    </p>
                                                )}
                                            </div>
                                        </>
                                    );
                                }}
                            />
                        </div>
                    </div>
                </div>

                <Controller
                    control={control}
                    name="teamIds"
                    render={({ field }) => (
                        <TeamsMultiSelect
                            options={teams ?? []}
                            value={field.value ?? []}
                            onChange={field.onChange}
                            errorMessage={errors.teamIds?.message}
                        />
                    )}
                />

                <div className="flex justify-end gap-3">
                    <Link
                        to="/client-management"
                        className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        disabled={mutate.isPending}
                        className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {mutate.isPending ? 'Creating...' : 'Create User'}
                    </button>
                </div>
            </form>
        </div>
    );
}
