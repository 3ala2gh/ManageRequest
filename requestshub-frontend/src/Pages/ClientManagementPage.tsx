import HeaderSection from '../components/ClientManagementComponents/HeaderSection';
import TableSection from '../components/ClientManagementComponents/TableSection';
import { useState } from 'react';
import { UseGetAndSearchClient } from '../Hooks/ClientManagementHook/UseGetAndSearchClients';
import { Link } from 'react-router-dom';
import EditClientDialog from '../components/ClientManagementComponents/EditClientDialog';
import Pageanations from '../components/ClientManagementComponents/Pageanations';
import { useAuth } from '../Hooks/useAuth';
import { PERMISSIONS } from '../constants/permissions';

export default function ClientManagementPage() {
    //   client id used when click on client and updated
    const [clinetId, setClientId] = useState<number | null>(null);
    const [editDialogFlag, setEditDialogFlag] = useState<boolean>(false);
    const [searchInput, setSearchInput] = useState('');

    // for pagenation
    const [PageNumber, setPageNumber] = useState<number>(1);
    const [PageSize, setPageSize] = useState<number>(10);

    const { clients, isLoading, isError, error } = UseGetAndSearchClient(
        searchInput,
        PageNumber,
        PageSize,
    );
    const { permissions } = useAuth();
    const permissionSet = new Set(permissions ?? []);
    const canCreateClient = permissionSet.has(PERMISSIONS.CREATE_CLIENT);
    const canEditClient = permissionSet.has(PERMISSIONS.EDIT_CLIENT);

    function handleChangeSearchInput(value: string) {
        setSearchInput(value);
    }

    function handleChangePageNumber(value: number) {
        setPageNumber(value);
    }
    function handlechangePageSize(value: number) {
        setPageSize(value);
    }

    return (
        <div className="overflow-hidden">
            <div className=" font-sans text-gray-700">
                <div className="flex justify-end">
                    {canCreateClient && (
                        <Link
                            to={'/client-management/create-new-client'}
                            className="bg-gray-900 w-fit px-4 py-3 mb-5 text-white rounded-2xl cursor-pointer capitalize font-bold "
                        >
                            + create & invite client
                        </Link>
                    )}
                </div>

                {/* Header Section: Search + Stats */}
                <HeaderSection
                    totalClient={clients?.totalClient}
                    activeClient={clients?.activeClient}
                    handleChangeSearchInput={handleChangeSearchInput}
                    handlechangePageSize={handlechangePageSize}
                    PageSize={PageSize}
                />
                {/* Table Section  */}
                <TableSection
                    canEditClient={canEditClient}
                    hasActiveFilters={!!searchInput.trim()}
                    setEditDialogFlag={setEditDialogFlag}
                    setClientId={setClientId}
                    isError={isError}
                    errorMessage={
                        error?.message || 'An unexpected error occurred'
                    }
                    isLoading={isLoading}
                    clients={clients?.clients || []}
                />
            </div>

            {!isError && (
                <Pageanations
                    totalClient={clients?.totalClient}
                    page={PageNumber}
                    PageSize={PageSize}
                    handleChangePageNumber={handleChangePageNumber}
                    hasNextPage={clients?.hasNextPage}
                />
            )}
            {editDialogFlag ? (
                <EditClientDialog
                    editDialogFlag={editDialogFlag}
                    setEditDialogFlag={setEditDialogFlag}
                    clinetId={clinetId}
                    clients={clients?.clients || []}
                />
            ) : (
                ''
            )}
        </div>
    );
}
