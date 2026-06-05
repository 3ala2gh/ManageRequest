export type user = {
    id: number;
    name: string;
    phoneNumber?: string;
    email: string;
    createdAt: Date | string;
    client: Client | null;
};

export type Client = {
    projectName: string;
    invitationStatus: string;
    teamId: number;
    isAllRequestDone: string;
    pages: page[];
    team: team;
};
export type page = {
    id: number;
    name: string;
};
export type team = {
    id: number;
    name:string;
    color: string;
    icon: string;
};

export type TableSectionProps = {
    clients: user[];
    isLoading: boolean;
    isError: boolean;
    errorMessage: string;
    canEditClient: boolean;
    hasActiveFilters?: boolean;
    setEditDialogFlag: React.Dispatch<React.SetStateAction<boolean>>;
    setClientId: React.Dispatch<React.SetStateAction<number | null>>;
};
