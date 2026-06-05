import type { UseFormRegister } from 'react-hook-form';
import type { RequestFormInput } from '../../../schema/Request/request.schema';

type Props = {
    register: UseFormRegister<RequestFormInput>;
    error?: string;
};

const RequestTitleField = ({ register, error }: Props) => {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 text-left">
                Request Title <span className="text-red-500">*</span>
            </label>
            <input
                maxLength={40}
                {...register('requestTitle')}
                className="w-full h-12 px-4 border border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none hover:bg-gray-50"
            />
            <p className="text-red-500 text-sm mt-1 text-left">{error}</p>
        </div>
    );
};

export default RequestTitleField;
