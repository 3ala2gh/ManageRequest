export type ChangeRequestStatusPayload = {
    requestId: number;
    statusId: number;
};

export type StatusChangedPayload = {
    requestId: number;
    statusId: number;
    statusName: string;
    clientId: number;
    teamId: number;
    changedByUserId: number;
};
