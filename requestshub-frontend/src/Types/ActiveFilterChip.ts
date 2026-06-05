import { ReactNode } from 'react';

export type ActiveFilterChip = {
    key: string;
    label: string;
    onClear: () => void;
    leadingVisual?: ReactNode;
};
