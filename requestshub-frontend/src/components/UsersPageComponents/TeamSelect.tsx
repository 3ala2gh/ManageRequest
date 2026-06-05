import Select, {
    //components,
    StylesConfig,
    // ValueContainerProps,
    // OptionProps,
} from 'react-select';

export type TeamSelectItem = {
    id: number;
    name: string;
    color?: string;
    icon?: string;
};

type TeamSelectOption = {
    value: number;
    label: string;
    color?: string;
    icon?: string;
};

type TeamSelectProps = {
    value?: number[];
    options: TeamSelectItem[];
    isDisabled?: boolean;
    onChange: (teamIds: number[]) => void;
};

const teamSelectStyles: StylesConfig<TeamSelectOption, true> = {
    container: (base) => ({
        ...base,
        width: '100%',
    }),

    control: (base, state) => ({
        ...base,
        minHeight: '48px',
        borderRadius: '14px',
        borderColor: state.isFocused ? '#60A5FA' : '#E5E7EB',
        boxShadow: 'none',
        paddingLeft: '4px',
        paddingRight: '4px',
        '&:hover': {
            borderColor: '#93C5FD',
        },
    }),

    valueContainer: (base) => ({
        ...base,
        padding: '3px 6px',
        gap: '4px',
    }),
    menu: (base) => ({
        ...base,
        zIndex: 50,
        borderRadius: '16px',
        overflow: 'hidden',
        boxShadow:
            '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)',
        marginTop: 8,
    }),

    menuList: (base) => ({
        ...base,
        maxHeight: '240px',
        paddingTop: 6,
        paddingBottom: 6,
    }),

    option: (base, state) => ({
        ...base,
        fontSize: '14px',
        fontWeight: 600,
        padding: '10px 12px',
        color: '#334155',
        backgroundColor: state.isSelected
            ? '#EFF6FF'
            : state.isFocused
              ? '#F8FAFC'
              : '#FFFFFF',
    }),
    multiValue: (base, state) => ({
        ...base,
        backgroundColor: `${state.data.color || '#E2E8F0'}22`,
        borderRadius: '9999px',
        margin: '2px',
    }),
    multiValueLabel: (base, state) => ({
        ...base,
        color: state.data.color || '#334155',
        fontSize: '12px',
        fontWeight: 600,
    }),
    multiValueRemove: (base, state) => ({
        ...base,
        color: state.data.color || '#334155',
        ':hover': {
            backgroundColor: `${state.data.color || '#E2E8F0'}33`,
            color: state.data.color || '#334155',
        },
    }),
    indicatorSeparator: () => ({
        display: 'none',
    }),
    clearIndicator: () => ({
        display: 'none',
    }),
    dropdownIndicator: (base) => ({
        ...base,
        padding: 6,
    }),

    menuPortal: (base) => ({
        ...base,
        zIndex: 9999,
    }),
};

const renderTeamOption = (option: TeamSelectOption) => (
    <div className="flex items-center gap-2">
        {option.icon ? (
            <span
                className="inline-flex h-5 w-5 items-center justify-center rounded-full"
                style={{ backgroundColor: `${option.color || '#E2E8F0'}22` }}
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.8}
                    stroke={option.color || '#475569'}
                    className="h-3.5 w-3.5"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d={option.icon}
                    />
                </svg>
            </span>
        ) : (
            <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: option.color || '#94A3B8' }}
            />
        )}
        <span>{option.label}</span>
    </div>
);

// function CompactValueContainer(
//     props: ValueContainerProps<TeamSelectOption, true>,
// ) {
//     const { getValue, children } = props;
//     const selected = getValue();

//     let displayText;

//     if (selected.length === 1) {
//         displayText = selected[0].label;
//     } else if (selected.length > 1) {
//         displayText = `${selected.length} teams`;
//     }

//     return (
//         <components.ValueContainer {...props}>
//             <div className="flex min-w-0 items-center gap-2 overflow-hidden">
//                 {selected.length > 0 && (
//                     <span className="inline-flex max-w-full items-center rounded-full bg-slate-100 px-1 py-1 text-sm font-medium text-slate-700 whitespace-nowrap">
//                         <span>{displayText}</span>
//                     </span>
//                 )}
//             </div>
//             {children}
//         </components.ValueContainer>
//     );
// }

// function CustomOption(props: OptionProps<TeamSelectOption, true>) {
//     const { isSelected, data } = props;

//     return (
//         <components.Option {...props}>
//             <div className="flex items-center justify-between gap-3">
//                 {renderTeamOption(data)}
//                 {isSelected && (
//                     <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         viewBox="0 0 24 24"
//                         fill="none"
//                         stroke="currentColor"
//                         strokeWidth="2.5"
//                         className="h-4 w-4 text-blue-500"
//                     >
//                         <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             d="M5 13l4 4L19 7"
//                         />
//                     </svg>
//                 )}
//             </div>
//         </components.Option>
//     );
// }

export default function TeamSelect({
    value,
    options,
    isDisabled = false,
    onChange,
}: TeamSelectProps) {
    const mappedOptions: TeamSelectOption[] = options.map((team) => ({
        value: team.id,
        label: team.name,
        color: team.color,
        icon: team.icon,
    }));

    return (
        <Select<TeamSelectOption, true>
            isMulti
            className="w-full"
            value={mappedOptions.filter((o) => (value ?? []).includes(o.value))}
            options={mappedOptions}
            onChange={(selected) => onChange(selected.map((o) => o.value))}
            isDisabled={isDisabled}
            placeholder="Select teams"
            styles={teamSelectStyles}
            formatOptionLabel={renderTeamOption}
            isSearchable={false}
            closeMenuOnSelect={false}
            hideSelectedOptions={false}
            menuPortalTarget={
                typeof window !== 'undefined' ? document.body : undefined
            }
            menuPosition="fixed"
        />
    );
}
