import { useRequestAttachmentState } from './useRequestAttachmentState';
import { useRequestForm } from './useRequestForm';
import { useRequestPagesState } from './useRequestPagesState';
import { useRequestSubmit } from './useRequestSubmit';

type Params = {
    onClose: () => void;
};

export const useRequestFormController = ({ onClose }: Params) => {
    const {
        control,
        register,
        handleSubmit,
        formState: { errors },
        watch,
        setValue,
        reset,
    } = useRequestForm();

    const selectedRequestType = watch('requestType');
    const shouldShowRestOfForm = Boolean(selectedRequestType);

    const pages = useRequestPagesState(watch, setValue);
    const attachment = useRequestAttachmentState(watch, setValue);

    const { isSubmitting, submitError, handleSubmitRequest } = useRequestSubmit(
        {
            onClose,
            reset,
            clearFileInput: attachment.clearFileInput,
        },
    );

    return {
        control,
        register,
        handleSubmit,
        errors,
        shouldShowRestOfForm,
        pages,
        attachment,
        isSubmitting,
        submitError,
        handleSubmitRequest,
    };
};
