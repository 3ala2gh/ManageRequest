export const REQUEST_TYPE_VALUES = ['BUG', 'IMPROVEMENT'] as const;

export type RequestTypeValue = (typeof REQUEST_TYPE_VALUES)[number];

export const REQUEST_TYPE_OPTIONS = REQUEST_TYPE_VALUES.map((value) => ({
    value,
    label: value.charAt(0) + value.slice(1).toLowerCase(),
})) as ReadonlyArray<{
    value: RequestTypeValue;
    label: string;
}>;

export const REQUEST_PRIORITY_VALUES = [
    'LOW',
    'MEDIUM',
    'HIGH',
    'CRITICAL',
] as const;

export type RequestPriorityValue = (typeof REQUEST_PRIORITY_VALUES)[number];

export const REQUEST_PRIORITY_OPTIONS = REQUEST_PRIORITY_VALUES.map(
    (value) => ({
        value,
        label: value.charAt(0) + value.slice(1).toLowerCase(),
    }),
) as ReadonlyArray<{
    value: RequestPriorityValue;
    label: string;
}>;

export const OTHER_PAGE_VALUE = -1;
export const OTHER_PAGE_LABEL = 'Other';
