export const statusColor = (status: string) => {
    switch (status.trim().toLowerCase()) {
        case 'to do':
            return {
                wrapper: 'bg-[#DBEAFE] text-[#1447E6]',
                dot: 'bg-[#1447E6]',
            };
        case 'in progress':
            return {
                wrapper: 'bg-[#FEF9C2] text-[#A65F00]',
                dot: 'bg-[#A65F00]',
            };
        case 'ready for testing':
            return {
                wrapper: 'bg-[#F3E8FF] text-[#8228E5]',
                dot: 'bg-[#8228E5]',
            };
        case 'pm pa approval':
        case 'pm ba approval':
        case 'pm/ba approval':
            return {
                wrapper: 'bg-[#F3F4F6] text-[#364153]',
                dot: 'bg-[#364153]',
            };
        case 'done':
            return {
                wrapper: 'bg-[#DBFCE7] text-[#008258]',
                dot: 'bg-[#008258]',
            };
        default:
            return { wrapper: 'bg-gray-100 text-gray-500', dot: 'bg-gray-400' };
    }
};

export const priorityColor = (priority: string) => {
    switch (priority.trim().toLowerCase()) {
        case 'high':
            return 'bg-[#FFEDD4] text-[#CA3522] border-[#FED7AA]';
        case 'medium':
            return 'bg-[#FEF9C2] text-[#BA5F00] border-[#FDE68A]';
        case 'critical':
            return 'bg-[#FFE2E2] text-[#C10007] border-[#FECACA]';
        case 'low':
            return 'bg-[#DBFCE7] text-[#008236] border-[#BBF7D0]';
        default:
            return 'bg-gray-100 text-gray-500 border-gray-200';
    }
};

export const formatEnumLabel = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return '-';
    const withSpaces = trimmed.replace(/_/g, ' ').toLowerCase();
    return withSpaces.replace(/\b\w/g, (c) => c.toUpperCase());
};

export const formatDate = (value?: string) => {
    if (!value) return '-';
    const d = new Date(value);
    return d.toLocaleDateString('en-US');
};
