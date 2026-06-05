import { ActiveFilterChip } from '../../Types/ActiveFilterChip';

type Props = {
    chips: ActiveFilterChip[];
};

export default function ActiveFilterChips({ chips }: Props) {
    return (
        <div className="flex flex-wrap items-center gap-2">
            {chips.map((chip) => (
                <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onClear}
                    className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100"
                    aria-label={`Clear ${chip.label} filter`}
                >
                    {chip.leadingVisual}
                    <span>{chip.label}</span>
                    <span className="text-base leading-none">x</span>
                </button>
            ))}
        </div>
    );
}
