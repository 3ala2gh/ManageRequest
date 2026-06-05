import { useQuery } from "@tanstack/react-query";
import { AuditLogQuery, AuditLogResponse, getAuditLogs } from "../api/auditLog/auditLog";

export function useAuditLogs (query : AuditLogQuery){
    return useQuery <AuditLogResponse>({
        queryKey: ['audit-logs', query],
        queryFn: ()=> getAuditLogs(query),
    })
}
