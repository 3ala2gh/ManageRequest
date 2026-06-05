import { FiChevronDown } from 'react-icons/fi';
import RolesUI from '../../Hooks/RoleHook/RoleUi';

import { UserType } from '../../Types/UserType';
import { PERMISSIONS } from '../../constants/permissions';
import TeamSelect, { TeamSelectItem } from './TeamSelect';
import Select, { StylesConfig } from 'react-select';
import { useAuth } from '../../Hooks/useAuth';
type UserTableProps = {
    users: UserType[];
    savingUserIds: number[];
    onRoleChange: (userId: number, nextRoleId: number) => void;
    onTeamChange: (userId: number, nextTeamIds: number[]) => void;
    roleOptions: Array<{
        id: number;
        roleName: string;
    }>;
    teamOptions: Array<{
        id: number;
        name: string;
        color?: string;
        icon?: string;
    }>;
};

export default function UserTable({
    users,
    savingUserIds,
    onRoleChange,
    onTeamChange,
    roleOptions,
    teamOptions,
}: UserTableProps) {
    const { permissions } = useAuth();
    const permissionSet = new Set(permissions ?? []);
    const canChangeUserRole = permissionSet.has(PERMISSIONS.UPDATE_ROLE);
    const canChangeTeam = permissionSet.has(PERMISSIONS.UPDATE_ROLE);


    const isAdminRole = (roleName?: string) =>
        roleName?.toUpperCase() === 'SUPER_ADMIN' ||
        roleName?.toUpperCase() === 'ADMIN';

    const selectTeamOptions: TeamSelectItem[] = teamOptions;
    const roleSelectOptions = roleOptions.map((role) => ({
        value: role.id,
        label: role.roleName,
    }));

    const roleSelectStyles: StylesConfig<
        { value: number; label: string },
        false
    > = {
        container: (base) => ({
            ...base,
            width: '100%',
        }),
        control: (base) => ({
            ...base,
            minHeight: '0',
            border: 'none',
            boxShadow: 'none',
            backgroundColor: 'transparent',
        }),
        valueContainer: (base) => ({
            ...base,
            padding: '0 6px',
        }),
        singleValue: (base) => ({
            ...base,
            color: 'inherit',
            fontSize: '11px',
            fontWeight: 700,
            textTransform: 'uppercase',
            marginLeft: 0,
            marginRight: 0,
        }),
        input: (base) => ({
            ...base,
            margin: 0,
            padding: 0,
        }),
        indicatorsContainer: () => ({
            display: 'none',
        }),
        indicatorSeparator: () => ({
            display: 'none',
        }),
      menu: (base) => ({
  ...base,
  zIndex: 50,
  minWidth: '100%',
  marginTop: 7,
  borderRadius: 0,
  border: '1px solid #9CA3AF',
  boxShadow: 'none',
  overflow: 'hidden',
}),

menuList: (base) => ({
  ...base,
  maxHeight: '220px',
  paddingTop: 0,
  paddingBottom: 0,
  borderRadius: 0,
}),

option: (base, state) => ({
  ...base,
  fontSize: '14px',
  fontWeight: 400,
  padding: '4px 16px',
  color: state.isSelected ? '#FFFFFF' : '#111827',
  backgroundColor: state.isSelected
    ? '#1F6FD1'
    : state.isFocused
      ? '#E5E7EB'
      : '#FFFFFF',
  textTransform: 'none',
  cursor: 'pointer',

  ':active': {
    backgroundColor: '#1F6FD1',
    color: '#FFFFFF',
  },
}),
    };

    return (
        <div className="min-h-[520px] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[920px] border-collapse text-center">
                    <thead>
                        <tr className="whitespace-nowrap border-b border-gray-100 text-xs tracking-wider text-gray-900 uppercase md:text-sm">
                            <th className="px-6 py-4 text-center font-semibold">
                                ID
                            </th>

                            <th className="px-6 py-4 text-center font-semibold">
                                Email
                            </th>

                            <th className="px-6 py-4 text-center font-semibold">
                                Name
                            </th>

                            <th className="px-6 py-4 text-center font-semibold">
                                Role
                            </th>

                            <th className="px-6 py-4 text-center font-semibold">
                                Team
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-50">
                        {users.map((user) => {
                            const roleStyle = RolesUI(user.role?.roleName);

                            return (
                                <tr
                                    key={user.id}
                                    className="transition-colors hover:bg-gray-50/70"
                                >
                                    <td className="px-6 py-4 text-center text-sm font-semibold whitespace-nowrap text-blue-600">
                                        {user.id}
                                    </td>

                                    <td className="px-6 py-4 text-center text-sm text-gray-700">
                                        {user.email}
                                    </td>

                                    <td className="px-6 py-4 text-center text-sm text-gray-800 whitespace-nowrap">
                                        {user.name}
                                    </td>

                                    {/* ROLE COLUMN */}
                                    <td className="px-6 py-4 text-center">
                                        {isAdminRole(user.role?.roleName) ? (
                                            <span>-</span>
                                        ) : (
                                            <div
                                                className={`relative inline-flex w-40 min-h-[38px] items-center gap-1 rounded-full px-2.5 py-1.5 text-left text-[10px] ${roleStyle.wrapper} ${
                                                    savingUserIds.includes(user.id) ||
                                                    !canChangeUserRole
                                                        ? 'opacity-60'
                                                        : ''
                                                }`}
                                            >
                                                <Select<
                                                    {
                                                        value: number;
                                                        label: string;
                                                    },
                                                    false
                                                >
                                                    className="w-full"
                                                    value={
                                                        roleSelectOptions.find(
                                                            (option) =>
                                                                option.value ===
                                                                user.role?.id,
                                                        ) ?? null
                                                    }
                                                    options={roleSelectOptions}
                                                    onChange={(option: any) => {
                                                        if (option) {
                                                            onRoleChange(
                                                                user.id,
                                                                option.value,
                                                            );
                                                        }
                                                    }}
                                                    isDisabled={
                                                        savingUserIds.includes(
                                                            user.id,
                                                        ) || !canChangeUserRole
                                                    }
                                                    isSearchable={false}
                                                    styles={roleSelectStyles}
                                                    menuPortalTarget={
                                                        typeof window !==
                                                        'undefined'
                                                            ? document.body
                                                            : undefined
                                                    }
                                                    menuPosition="fixed"
                                                />

                                                <FiChevronDown className="pointer-events-none absolute right-2 text-[13px]" />
                                            </div>
                                        )}
                                    </td>

                                    {/* TEAM COLUMN */}
                                    <td className="px-6 py-4 text-center">
                                        {isAdminRole(user.role?.roleName) ? (
                                            <span>
                                                -
                                            </span>
                                        ) : (
                                            <div className="inline-flex w-56">
                                                <TeamSelect
                                                    value={
                                                        user.teams?.map(
                                                            (team) => team.id,
                                                        ) ?? []
                                                    }
                                                    options={selectTeamOptions}
                                                    isDisabled={!canChangeTeam}
                                                    onChange={(teamIds) =>
                                                        onTeamChange(
                                                            user.id,
                                                            teamIds,
                                                        )
                                                    }
                                                />
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
