import { Team } from '../../Types/TeamType';
import InputError from '../InputError';

export default function Teams({
    teams,
    errors,
    register,
    fieldName = 'teamId',
    multiple = false,
}: {
    teams: Team[] | undefined;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    errors: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    register: any;
    fieldName?: 'teamId' | 'teamIds';
    multiple?: boolean;
}) {
    return (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Teams</h2>
            <p className="text-sm text-gray-500 mb-4">
                {multiple
                    ? 'Select pods to assign to this user'
                    : 'Select pod to assign to this client'}
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {teams?.map((team: Team) => (
                    <label
                        key={team.id}
                        className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                        <input
                            {...register(fieldName, {
                                required: multiple
                                    ? 'Please select at least one team'
                                    : 'Please select a team',
                                valueAsNumber: true,
                            })}
                            type={multiple ? 'checkbox' : 'radio'}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            value={team.id}
                        />
                        <div className="flex-1">
                            <div className="text-sm font-medium text-gray-900">
                                POD : {team.name}
                            </div>
                            <div className="text-xs text-gray-500">
                                {team.users.length} members
                            </div>
                        </div>
                    </label>
                ))}
            </div>

            {errors?.[fieldName]?.message && (
                <InputError text={errors[fieldName].message} />
            )}
        </div>
    );
}
