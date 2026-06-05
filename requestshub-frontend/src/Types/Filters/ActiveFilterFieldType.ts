import { ReactNode } from 'react';

export type ActiveFilterField = {
    key: string;
    value: string;
    onClear: () => void;
    label?: string;
    leadingVisual?: ReactNode;
    trim?: boolean;
};

export type ActiveFilterItem = {
    isActive: boolean;
    key: string;
    label: string;
    onClear: () => void;
    leadingVisual?: ReactNode;
};
