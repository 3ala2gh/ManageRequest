import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    requestSchema,
    RequestFormData,
    RequestFormInput,
} from '../../schema/Request/request.schema';
import { createRequestFormDefaultValues } from '../../constants/Request/defaultRequestValues';

export const useRequestForm = () => {
    return useForm<RequestFormInput, unknown, RequestFormData>({
        resolver: zodResolver(requestSchema),
        defaultValues: createRequestFormDefaultValues(),
    });
};
