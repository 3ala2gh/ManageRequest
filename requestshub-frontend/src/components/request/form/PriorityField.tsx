import type { UseFormRegister } from 'react-hook-form';
import { REQUEST_PRIORITY_OPTIONS } from '../../../constants/Request/requestConstant';
import type { RequestFormInput } from '../../../schema/Request/request.schema';

type Props = {
    register: UseFormRegister<RequestFormInput>;
    error?: string;
};

const PriorityField = ({ register, error }: Props) => {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 text-left">
                Priority <span className="text-red-500">*</span>
            </label>
            <select
                {...register('priority')}
                className="w-full h-12 px-4 border border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none hover:bg-gray-50"
            >
                <option value="">Select priority</option>
                {REQUEST_PRIORITY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            <p className="text-red-500 text-sm mt-1 text-left">{error}</p>
        </div>
    );
};

export default PriorityField;
