import { useState } from 'react';
import ErrorMessage from '../components/SharedComponents/ErrorMessage';
import UsersSearchBar from '../components/UsersPageComponents/usersSearchBar';
import { useDebounce } from 'use-debounce';
import { useNavigate } from 'react-router-dom';
import UserTable from '../components/UsersPageComponents/UserTable';
import { UserType } from '../Types/UserType';
import { UseGetUser } from '../Hooks/Users/UseGetUser';
import { UseGetRole } from '../Hooks/Users/UseGetRole';
import { UseGetTeam } from '../Hooks/Users/UseGetTeam';
import { UseChangeRole } from '../Hooks/Users/UseChangeRole';
import { UsechangeTeam } from '../Hooks/Users/UseChangeTeam';
import { UseRefreshUser } from '../Hooks/Users/UseRefreshUser';
import { useAuth } from '../Hooks/useAuth';
import { PERMISSIONS } from '../constants/permissions';

export default function UsersPage() {
    const [users, setUsers] = useState<UserType[]>([]);
    const [savingUserIds, setSavingUserIds] = useState<number[]>([]);
    const [search, setSearch] = useState('');
    const [roleName, setRoleName] = useState('');
    const [teamId, setTeamId] = useState('');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
    const [debouncedSearch] = useDebounce(search, 500);
    const navigate = useNavigate();

    const { user, isLoading, isError } = UseGetUser(
        debouncedSearch,
        roleName,
        teamId,
        sortDirection,
    );

    const { roleOptions } = UseGetRole();
    const { teamOtions } = UseGetTeam();

    UseRefreshUser(user, setUsers);

    const { handleRoleChange } = UseChangeRole(
        user,
        setUsers,
        roleOptions,
        setSavingUserIds,
    );

    const { handleTeamChange } = UsechangeTeam(
        users,
        setUsers,
        teamOtions,
        setSavingUserIds,
    );
  const {permissions} = useAuth();
    const permissionSet= new Set(permissions?? []);
    const canCreateUser= permissionSet.has(PERMISSIONS.CREATE_USER)

    return (
        <>
            <div className="mb-8 flex justify-between items-start">
                <div className="flex flex-col items-start text-left">
                    <h1 className="text-3xl font-bold leading-tight">
                        Users  Management
                    </h1>
                    <p className="mt-1 self-start text-left text-base text-gray-500">
                        Manage users roles 
                    </p>
                </div>

                <div className="flex gap-3">
                    {canCreateUser && (
                    <button
                        onClick={() => {
                            navigate('/users-management/create-user');
                        }}
                        className="bg-gray-900 w-fit px-4 py-3 text-white rounded-2xl cursor-pointer capitalize font-bold"
                    >
                        + create user
                    </button>
                    )}
                </div>
            </div>
            {isLoading ? (
                <p>Loading...</p>
            ) : isError ? (
                <div className="absolute left-2/4 top-2/4">
                    <ErrorMessage
                        error="Failed to load requests"
                        Textcolor="text-red-500"
                        borderColor="text-red-300"
                    />
                </div>
            ) : (
                <div className="flex min-h-screen flex-col">
                    <div className="mb-4">
                        <UsersSearchBar
                            search={search}
                            roleName={roleName}
                            teamId={teamId}
                            roleOptions={roleOptions}
                            teamOptions={teamOtions}
                            sortDirection={sortDirection}
                            onSearch={setSearch}
                            onRoleChange={setRoleName}
                            onTeamChange={setTeamId}
                            onSortDirectionChange={setSortDirection}
                        />
                    </div>
                    <UserTable
                        users={users}
                        savingUserIds={savingUserIds}
                        onRoleChange={handleRoleChange}
                        onTeamChange={handleTeamChange}
                        roleOptions={roleOptions}
                        teamOptions={teamOtions}
                    />
                </div>
            )}

        </>
    );
}
