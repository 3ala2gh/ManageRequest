type RoleOptions = {
    id: number;
    roleName: string;
};
type Props = {
    role: number | undefined;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onChange: any;
    disabled: boolean;
    roleOptions: RoleOptions[];
};
export default function RolesDropDown({
    role,
    onChange,
    disabled,
    roleOptions,
}: Props) {
    return (
        <select
            value={role ?? ''}
            onChange={onChange}
            disabled={disabled}
            className="w-full cursor-pointer appearance-none bg-transparent px-1 pr-6 text-[11px] font-bold uppercase outline-none disabled:cursor-not-allowed"
        >
            <option value="" defaultValue={''}>
                Select role
            </option>
            {roleOptions.map((role) => (
                <option
                    key={role.id}
                    value={role.id}
                    className="bg-white px-2 py-1 text-slate-700"
                >
                    {role.roleName}
                </option>
            ))}
        </select>
    );
}
