import { api } from '../../config/axios.config';

export type AuditLogQuery = {
  page?: number;
  pageSize?: number;
  actorId?: number;
  action?: string;
  search?: string;
  sortDirection?: 'asc' | 'desc';
  itemId?: number;
  from?: string;
  to?: string;
};

export type AuditLogItem = {
  id: number;
  actorId?: number | null;
  actorName?: string | null;
  action: string;
  itemType: string;
  itemId?: number | null;
  itemLabel?: string | null;
  createdAt: string;
};

export type AuditLogResponse = {
  data: AuditLogItem[];
  total: number;
  page: number;
  pageSize: number;
};

export type DailyActivitySummaryResponse = {
  message: string;
  reportDate: string;
  recipients: string[];
  totals: {
    statusChanges: number;
    notesAdded: number;
    assignments: number;
    total: number;
  };
  usersWithActivity: number;
  usersWithoutActivity: number;
};

export async function getAuditLogs(query: AuditLogQuery): Promise<AuditLogResponse> {
  const res = await api.get('/audit-log', {
    params: {
      page: query.page ?? 1,
      pageSize: query.pageSize ?? 10,
      actorId: query.actorId,
      action: query.action || undefined,
      search: query.search || undefined,
      sortDirection: query.sortDirection || undefined,
      itemId: query.itemId,
      from: query.from || undefined,
      to: query.to || undefined,
    },
    withCredentials: true,
  });

  return res.data;
}

export async function sendDailyActivitySummaryEmail(): Promise<DailyActivitySummaryResponse> {
  const res = await api.post('/audit-log/daily-summary/email', {}, {
    withCredentials: true,
  });

  return res.data;
}
