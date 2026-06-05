export type CompletionTimelineItem = {
    fromStatus: string;
    toStatus: string;
    changedAtIso: string;
    changedByName: string;
};

export type RequestCompletionSummaryInput = {
    requestId: number;
    requestTitle: string;
    requestType: string;
    requestPriority: string;
    requestStatus: string;
    projectName: string;
    createdAtIso: string;
    completedAtIso: string;
    clientName: string;
    assignedUserName: string | null;
    pages: string[];
    moreInformation: string | null;
    timeline: CompletionTimelineItem[];
};
