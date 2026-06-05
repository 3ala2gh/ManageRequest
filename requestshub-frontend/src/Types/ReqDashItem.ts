export type ReqDashItem = {
  id: number;
  userId?: number | null;
  user?: {
    id: number;
    name: string;
  } | null;
  requestTitle: string;
  requestType: string;
  priority: string;
  createdAt?: string;
  attachment?: string | null;
  attachmentOriginalName?: string | null;
  status?: { id?: number; name?: string };
  client?: { projectName?: string; teamId?: number | null };
};

export type BoardState = Record<number, ReqDashItem[]>;
