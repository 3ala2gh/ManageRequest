import type { RequestFormInput } from '../../schema/Request/request.schema';

export function createRequestFormDefaultValues(): RequestFormInput {
    return {
        requestType: '',
        requestTitle: '',
        pages: [],
        priority: '',
        moreInformation: '',
        attachment: undefined,
    };
}
