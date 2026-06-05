import Select, { StylesConfig } from 'react-select';
import { Team } from '../../Types/TeamType';
import InputError from '../InputError';

type TeamSelectOption = {
    value: number;
    label: string;
    color: string;
    icon: string;
    members: number;
};

type TeamsMultiSelectProps = {
    options: Team[];
    value: number[];
    onChange: (teamIds: number[]) => void;
    errorMessage?: string;
     isMulti?: boolean;
    title?: string;
    description?: string;
    placeholder?: string;
};

const teamMultiStyles: StylesConfig<TeamSelectOption, boolean> = {
    container: (base) => ({
        ...base,
        width: '100%',
    }),
    control: (base, state) => ({
        ...base,
        minHeight: '52px',
        borderRadius: '16px',
        borderColor: state.isFocused ? '#3B82F6' : '#E2E8F0',
        boxShadow: state.isFocused
            ? '0 0 0 4px rgba(59, 130, 246, 0.12)'
            : '0 1px 2px rgba(15, 23, 42, 0.04)',
        backgroundColor: '#FFFFFF',
        padding: '4px 6px',
        transition: 'all 120ms ease',
        '&:hover': {
            borderColor: '#93C5FD',
        },
    }),
    valueContainer: (base) => ({
        ...base,
        gap: '6px',
        padding: '0 4px',
    }),
    placeholder: (base) => ({
        ...base,
        color: '#64748B',
        fontSize: '14px',
        fontWeight: 500,
    }),
    multiValue: (base, state) => ({
        ...base,
        borderRadius: '9999px',
        backgroundColor: `${state.data.color}1A`,
        border: `1px solid ${state.data.color}44`,
        paddingLeft: '4px',
    }),
    multiValueLabel: (base, state) => ({
        ...base,
        color: state.data.color,
        fontSize: '12px',
        fontWeight: 700,
        paddingRight: '2px',
    }),
    multiValueRemove: (base, state) => ({
        ...base,
        color: state.data.color,
        borderRadius: '9999px',
        ':hover': {
            backgroundColor: `${state.data.color}2A`,
            color: state.data.color,
        },
    }),
    option: (base, state) => ({
        ...base,
        backgroundColor: state.isSelected
            ? '#EFF6FF'
            : state.isFocused
              ? '#F8FAFC'
              : '#FFFFFF',
        color: '#0F172A',
        fontSize: '13px',
        fontWeight: 600,
        padding: '10px 12px',
    }),
    menu: (base) => ({
        ...base,
        borderRadius: '14px',
        overflow: 'hidden',
        boxShadow:
            '0 20px 25px -5px rgba(15, 23, 42, 0.12), 0 8px 10px -6px rgba(15, 23, 42, 0.08)',
        zIndex: 60,
    }),
    indicatorSeparator: () => ({
        display: 'none',
    }),
    dropdownIndicator: (base, state) => ({
        ...base,
        color: state.isFocused ? '#2563EB' : '#64748B',
        ':hover': {
            color: '#2563EB',
        },
    }),
    menuPortal: (base) => ({
        ...base,
        zIndex: 9999,
    }),
};

function renderTeamOption(option: TeamSelectOption) {
    return (
        <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
                <span
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full"
                    style={{ backgroundColor: `${option.color}22` }}
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.8}
                        stroke={option.color}
                        className="h-4 w-4"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d={option.icon}
                        />
                    </svg>
                </span>
                <span className="font-semibold text-slate-800">
                    {option.label}
                </span>
            </div>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                {option.members} members
            </span>
        </div>
    );
}

export default function TeamsMultiSelect({
    options,
    value,
    onChange,
    errorMessage,
        isMulti = true,
    title = 'Teams',
    description = 'Assign one or more pods for this user',
    placeholder = 'Select teams...',
}: TeamsMultiSelectProps) {
    const mappedOptions: TeamSelectOption[] = options.map((team) => ({
        value: team.id,
        label: team.name,
        color: team.color || '#3B82F6',
        icon: team.icon || '',
        members: team.users?.length ?? 0,
    }));

    const selectedOptions = mappedOptions.filter((option) =>
        value.includes(option.value),
    );
    const selectedSingleOption =
    mappedOptions.find((option) => option.value === value[0]) ?? null;

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-4">
                <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {description}
                </p>
            </div>

    {isMulti ? (
    <Select<TeamSelectOption, true>
        isMulti
        options={mappedOptions}
        value={selectedOptions}
        onChange={(selected) => onChange(selected.map((o) => o.value))}
        styles={teamMultiStyles}
        closeMenuOnSelect={false}
        hideSelectedOptions={false}
        placeholder={placeholder}
        formatOptionLabel={renderTeamOption}
        menuPortalTarget={
            typeof window !== 'undefined' ? document.body : undefined
        }
        menuPosition="fixed"
        noOptionsMessage={() => 'No teams found'}
    />
) : (
    <Select<TeamSelectOption, false>
        isMulti={false}
        options={mappedOptions}
        value={selectedSingleOption}
        onChange={(selected) => onChange(selected ? [selected.value] : [])}
        styles={teamMultiStyles}
        closeMenuOnSelect
        hideSelectedOptions={false}
        placeholder={placeholder}
        formatOptionLabel={renderTeamOption}
        menuPortalTarget={
            typeof window !== 'undefined' ? document.body : undefined
        }
        menuPosition="fixed"
        noOptionsMessage={() => 'No teams found'}
    />
)}


<div className="mt-3 text-xs font-medium text-slate-500">
    {isMulti
        ? `${selectedOptions.length} team${selectedOptions.length === 1 ? '' : 's'} selected`
        : selectedSingleOption
          ? '1 team selected'
          : 'No team selected'}
</div>


            {errorMessage ? <InputError text={errorMessage} /> : null}
        </div>
    );
}
