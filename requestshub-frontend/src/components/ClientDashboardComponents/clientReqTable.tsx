import BaseRequestsTable from '../SharedComponents/BaseRequestsTable';
import RequestRow from './clientReqRow';

export type RequestType = {
  id: number;
  requestTitle: string;
  requestType: string;
  clientName: string;
  clientEmail: string;
  pages: string[];
  priority: string;
  attachment?: string;
  RequestStatus: string;
  attachmentOriginalName: string;
};

type RequestsTableProps = {
    requests: RequestType[];
    pageSize: number;
    pageSizeOptions: number[];
    onPageSizeChange: (value: number) => void;
};

const clientHeaders = [
  'Request ID',
  'Request Name',
  'Request Type',
  'Pages',
  'Attachment',
  'Priority',
  'Status',
];

export default function RequestsTable({
    requests,
    pageSize,
    pageSizeOptions,
    onPageSizeChange,
}: RequestsTableProps) {
  return (
    <BaseRequestsTable
      headers={clientHeaders}
      hasRows={Array.isArray(requests) && requests.length > 0}
      pageSize={pageSize}
      pageSizeOptions={pageSizeOptions}
      onPageSizeChange={onPageSizeChange}
      emptyText="No requests found yet"
    >
      {Array.isArray(requests) &&
        requests.map((req) => <RequestRow key={req.id} request={req} />)}
    </BaseRequestsTable>
  );
}
