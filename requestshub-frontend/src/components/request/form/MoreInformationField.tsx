import { Controller, type Control } from 'react-hook-form';
import type {
    RequestFormData,
    RequestFormInput,
} from '../../../schema/Request/request.schema';
import RichTextEditor from '../../RichTextEditor';

type Props = {
    control: Control<RequestFormInput, unknown, RequestFormData>;
};

const MoreInformationField = ({control }: Props) => {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 text-left">
                More Information
            </label>
            <Controller
        name="moreInformation"
        control={control}
        render={({ field }) => (
          <RichTextEditor
            value={field.value ?? ''}
            onChange={field.onChange}
          />
        )}
      />
        </div>
    );
};

export default MoreInformationField;
