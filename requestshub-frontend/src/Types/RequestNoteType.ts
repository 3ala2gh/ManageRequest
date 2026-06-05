export type AddRequestNotePayload = {
    requestId: number;
    note: string;
    mentionedUserIds?: number[];
};
