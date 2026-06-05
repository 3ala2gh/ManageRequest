import { useEffect, useState } from 'react';
import { useDebounce } from 'use-debounce';
import BaseRequestsTable from '../components/SharedComponents/BaseRequestsTable';
import ErrorMessage from '../components/SharedComponents/ErrorMessage';
import Loader from '../components/SharedComponents/Loader';
import CreatePodDialog from '../components/UsersPageComponents/CreatePodDialog';
import { useTeamsManagement } from '../Hooks/useTeamsManagement';
import TeamsManagementFilter from '../components/TeamsManagementComponents/TeamsManagementFilter';
import { Icons } from '../Svg/Icons';
import { TeamsManagementResponse } from '../Types/Teams Management/TeamsManagementResponseType';
import { teamHeaders } from '../constants/TeamsManagement/TeamHeaders';
import { pageSizeOptions } from '../constants/TeamsManagement/PageSizeOptions';
import TeamViewModal from '../components/Teams/TeamViewModal';
import TeamsManagementTable from '../components/TeamsManagementComponents/TeamsManagementTable';
import { useAuth } from '../Hooks/useAuth';
import { PERMISSIONS } from '../constants/permissions';

export type TeamsManagementItem = TeamsManagementResponse['teams'][number];

const TeamsManagement = () => {
    const [search, setSearch] = useState('');
    const [colorFilter, setColorFilter] = useState('');
    const [iconFilter, setIconFilter] = useState('');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
    const [pageSize, setPageSize] = useState(10);
    const [page, setPage] = useState(1);
    const [selectedTeam, setSelectedTeam] =
        useState<TeamsManagementItem | null>(null);

    const [teamToEdit, setTeamToEdit] = useState<TeamsManagementItem | null>(
        null,
    );
    const [createTeamModalOpen, setCreateTeamModalOpen] = useState(false);

    const [debouncedSearch] = useDebounce(search, 600);

    const { data, isLoading, isError, isFetching } = useTeamsManagement({
        search: debouncedSearch.trim() || undefined,
        color: colorFilter || undefined,
        icon: iconFilter || undefined,
        sortDirection,
        pageNumber: page,
        pageSize,
    });

    const teams = data?.teams ?? [];
    const total = data?.total ?? 0;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const uniqueColors = data?.filters?.colors ?? [];
    const uniqueIcons = data?.filters?.icons ?? [];
    const { permissions } = useAuth();
    const permissionSet = new Set(permissions ?? []);
    const canAddTeam = permissionSet.has(PERMISSIONS.CREATE_TEAM);

    useEffect(() => {
        if (teams.length === 0 && total > 0 && page > 1) {
            setPage(1);
        }
    }, [teams.length, total, page]);

    if (isError) {
        return (
            <div className="absolute left-2/4 top-2/4">
                <ErrorMessage
                    error="Failed to load teams"
                    Textcolor="text-red-500"
                    borderColor="text-red-300"
                />
            </div>
        );
    }

    return (
        <>
            <div className="mb-8 flex items-start justify-between">
                <div className="flex flex-col items-start text-left">
                    <h1 className="text-3xl font-bold leading-tight">
                        Teams Management
                    </h1>
                    <p className="mt-1 text-base text-gray-500">
                        View teams and their members
                    </p>
                </div>
                {canAddTeam && (
                    <button
                        type="button"
                        onClick={() => setCreateTeamModalOpen(true)}
                        className="bg-gray-900 w-fit px-4 py-3 text-white rounded-2xl cursor-pointer capitalize font-bold"
                    >
                        + create team
                    </button>
                )}
            </div>

            <TeamsManagementFilter
                search={search}
                color={colorFilter}
                icon={iconFilter}
                sortDirection={sortDirection}
                colorOptions={uniqueColors}
                iconOptions={uniqueIcons}
                onSearchChange={(value) => {
                    setSearch(value);
                    setPage(1);
                }}
                onColorChange={(value) => {
                    setColorFilter(value);
                    setPage(1);
                }}
                onIconChange={(value) => {
                    setIconFilter(value);
                    setPage(1);
                }}
                onSortDirectionChange={(value) => {
                    setSortDirection(value);
                    setPage(1);
                }}
                onClear={() => {
                    setSearch('');
                    setColorFilter('');
                    setIconFilter('');
                    setSortDirection('asc');
                    setPage(1);
                }}
            />

            {isLoading ? (
                <div className="mb-4">
                    <Loader />
                </div>
            ) : (
                <>
                    {isFetching && (
                        <div className="mb-3">
                            <Loader />
                        </div>
                    )}

                    <BaseRequestsTable
                        headers={teamHeaders}
                        hasRows={teams.length > 0}
                        showPageSize
                        pageSize={pageSize}
                        pageSizeOptions={pageSizeOptions}
                        onPageSizeChange={(value) => {
                            setPageSize(value);
                            setPage(1);
                        }}
                        emptyText="No teams found yet"
                    >
                        <TeamsManagementTable
                            teams={teams}
                            onViewTeam={setSelectedTeam}
                            onEditTeam={setTeamToEdit}
                        />
                    </BaseRequestsTable>
                </>
            )}
            <div className="mt-4 flex w-full items-center justify-between">
                <p className="text-sm text-gray-500">
                    Showing {teams.length} of {total} teams
                </p>
                <div className="flex flex-1 items-center justify-center gap-2">
                    <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="cursor-pointer p-2 rounded-lg border border-gray-300 bg-white text-gray-600 transition-all hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
                    >
                        <Icons.ArrowLeft />
                    </button>
                    <div className="flex items-center gap-1">
                        {Array.from(
                            { length: totalPages },
                            (_, i) => i + 1,
                        ).map((num) => (
                            <button
                                key={num}
                                onClick={() => setPage(num)}
                                className={`cursor-pointer h-9 rounded-lg text-sm font-medium transition-all p-2 ${
                                    page === num
                                        ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                                        : 'bg-white border border-gray-300 text-gray-600 hover:border-blue-400 hover:text-blue-600'
                                }`}
                            >
                                {num}
                            </button>
                        ))}
                    </div>
                    <button
                        type="button"
                        disabled={!data?.hasNextPage}
                        onClick={() =>
                            setPage((p) => Math.min(totalPages, p + 1))
                        }
                        className="cursor-pointer p-2 rounded-lg border border-gray-300 bg-white text-gray-600 transition-all hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
                    >
                        <Icons.ArrowRight />
                    </button>
                </div>
                <div className="w-[150px]" />
            </div>

            <TeamViewModal
                isOpen={Boolean(selectedTeam)}
                onClose={() => setSelectedTeam(null)}
                title={selectedTeam ? `${selectedTeam.name} Members` : ''}
                subtitle={`Total members: ${selectedTeam?.users?.length ?? 0}`}
                selectedTeam={selectedTeam}
            />

            {Boolean(teamToEdit) && (
                <CreatePodDialog
                    isOpen={Boolean(teamToEdit)}
                    setIsOpen={(value) => {
                        if (!value) setTeamToEdit(null);
                    }}
                    mode="edit"
                    teamToEdit={teamToEdit}
                />
            )}

            {createTeamModalOpen && (
                <CreatePodDialog
                    isOpen={createTeamModalOpen}
                    setIsOpen={setCreateTeamModalOpen}
                />
            )}
        </>
    );
};

export default TeamsManagement;
