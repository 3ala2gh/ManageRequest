import DataInput from '../components/DataInput';
import BackArrow from '../components/svg/BackArrow';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    type ClientFormData,
    CreateClientSchema,
} from '../schema/user/CreateClient.schema';
import { usePages } from '../Hooks/usePages';
import { useTeams } from '../Hooks/useTeams';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import CreateClientPages from '../components/CreateClientComponents/pages';
import ErrorMessage from '../components/SharedComponents/ErrorMessage';
import { useCreateClient } from '../Hooks/Users/UseCreateClient';
import TeamsMultiSelect from '../components/UsersPageComponents/TeamsMultiSelect';

export function ClientRegistrationPage() {
    const { data } = usePages();
    const { data: teams } = useTeams();
    const [successMessage, setSuccessMessage] = useState<string>();
    const [globalError, setGlobalError] = useState<string>();
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [selectedPages, setSelectedPages] = useState<string[]>([]);

    const {
        handleSubmit,
        register,
        setError,
        setValue,
        watch,
        formState: { errors },
        reset,
    } = useForm<ClientFormData>({
        defaultValues: {
            projectName: '',
            email: '',
            name: '',
            password: '',
            phoneNumber: '',
            teamId: undefined,
        },
        resolver: zodResolver(CreateClientSchema),
    });
    const mutate = useCreateClient({
        setSelectedPages,
        reset,
        setError,
        setGlobalError,
        setSuccessMessage,
    });
    const onSumbit = (data: ClientFormData) => {
        mutate.mutate(data);
    };
    const selectedTeamId = watch('teamId');

    return (
        <div id="container ">
            <div className="mb-8 text-left">
                <Link
                    className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
                    to="/client-management"
                >
                    <BackArrow />
                    Back to Client Management
                </Link>

                <h1 className="text-3xl font-semibold text-gray-900">
                    Create New Client
                </h1>

                <p className="text-gray-500 mt-1">
                    Add a new client to the portal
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
                onSubmit={handleSubmit(onSumbit)}
                className="space-y-6 text-left"
            >
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">
                        Client Details
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <DataInput
                                errorMessage={
                                    errors.name
                                        ? errors.name.message
                                        : undefined
                                }
                                title="Client Name "
                                required={false}
                                {...register('name')}
                                type="text"
                                placeholder="Enter client name"
                            />
                        </div>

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
                                type="email"
                                placeholder="client@example.com"
                            />
                        </div>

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
                                placeholder="Enter password"
                            />
                        </div>

                        <div>
                            <DataInput
                                errorMessage={
                                    errors.projectName
                                        ? errors.projectName.message
                                        : undefined
                                }
                                title="Project"
                                required={false}
                                {...register('projectName')}
                                type="text"
                                placeholder="Enter project name"
                            />
                        </div>

                        <div>
                            <DataInput
                                required={false}
                                title="Phone Number"
                                errorMessage={
                                    errors.phoneNumber
                                        ? errors.phoneNumber.message
                                        : undefined
                                }
                                {...register('phoneNumber')}
                                type="tel"
                                pattern="^\+?\d*$"
                                placeholder="+1-555-0000"
                            />
                        </div>
                    </div>
                </div>

                <TeamsMultiSelect
                    options={teams ?? []}
                    value={
                        typeof selectedTeamId === 'number'
                            ? [selectedTeamId]
                            : []
                    }
                    onChange={(teamIds) =>
                        setValue('teamId', teamIds[0], {
                            shouldDirty: true,
                            shouldValidate: true,
                        })
                    }
                    errorMessage={errors.teamId?.message}
                    isMulti={false}
                    title="Team"
                    description="Select pod to assign to this client"
                    placeholder="Select one team..."
                />

                <CreateClientPages
                    register={register}
                    setIsOpen={setIsOpen}
                    selectedPages={selectedPages}
                    setSelectedPages={setSelectedPages}
                    data={data ?? []}
                    setValue={setValue}
                    errors={errors}
                    isOpen={isOpen}
                />

                {errors?.morePages?.message && (
                    <ErrorMessage
                        error={errors.morePages.message}
                        Textcolor="texxt-red-500"
                        borderColor="text-red-300"
                    />
                )}
                {console.log(errors)!}

                <div className="flex justify-end gap-3">
                    <Link
                        to={'/client-management'}
                        className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        disabled={mutate.isPending}
                        className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {mutate.isPending ? 'Creating...' : 'Create Client'}
                    </button>
                </div>
            </form>
        </div>
    );
}
