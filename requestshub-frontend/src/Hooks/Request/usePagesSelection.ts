import type { UseFormSetValue, UseFormWatch } from 'react-hook-form';
import type { RequestFormInput } from '../../schema/Request/request.schema';
import { OTHER_PAGE_VALUE } from '../../constants/Request/requestConstant';

export const usePagesSelection = (
    watch: UseFormWatch<RequestFormInput>,
    setValue: UseFormSetValue<RequestFormInput>,
) => {
    const selectedPages = watch('pages');

    const togglePage = (page: number) => {
        if (Number.isNaN(page)) {
            return;
        }

        if (page === OTHER_PAGE_VALUE) {
            const updated = selectedPages.includes(OTHER_PAGE_VALUE)
                ? []
                : [OTHER_PAGE_VALUE];

            setValue('pages', updated, {
                shouldValidate: true,
                shouldDirty: true,
            });
            return;
        }

        const selectedWithoutOther = selectedPages.filter(
            (item) => item !== OTHER_PAGE_VALUE,
        );

        const updated = selectedWithoutOther.includes(page)
            ? selectedWithoutOther.filter((item) => item !== page)
            : [...selectedWithoutOther, page];

        setValue('pages', updated, {
            shouldValidate: true,
            shouldDirty: true,
        });
    };
    return { selectedPages, togglePage };
};
