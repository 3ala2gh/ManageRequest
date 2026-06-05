import { useRequestFormController } from '../../Hooks/Request/useRequestFormController';
import AttachmentField from './form/AttachmentField';
import MoreInformationField from './form/MoreInformationField';
import PagesField from './form/PagesField';
import PriorityField from './form/PriorityField';
import RequestFormActions from './form/RequestFormActions';
import RequestTitleField from './form/RequestTitleField';
import RequestTypeField from './form/RequestTypeField';

type Props = {
    onClose: () => void; 
};

const RequestForm = ({ onClose  }: Props) => {
    const {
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
    } = useRequestFormController({ onClose });

    return (
        <form
            onSubmit={handleSubmit(handleSubmitRequest)}
            className="p-4 space-y-5"
        >
            <RequestTypeField
                register={register}
                error={errors.requestType?.message as string | undefined}
            />

            {shouldShowRestOfForm ? (
                <>
                    <RequestTitleField
                        register={register}
                        error={
                            errors.requestTitle?.message as string | undefined
                        }
                    />

                    <PagesField
                        isPagesOpen={pages.isPagesOpen}
                        selectedPages={pages.selectedPages}
                        placeholderText={pages.placeholderText}
                        selectedPageChips={pages.selectedPageChips}
                        pageOptions={pages.pageOptions}
                        isLoadingOptions={pages.isLoadingOptions}
                        optionsError={pages.optionsError}
                        onToggleDropdown={pages.onToggleDropdown}
                        onCloseDropdown={pages.onCloseDropdown}
                        onTogglePage={pages.onTogglePage}
                        error={errors.pages?.message as string | undefined}
                    />

                    <PriorityField
                        register={register}
                        error={errors.priority?.message as string | undefined}
                    />

                    <MoreInformationField control={control} />

                    <AttachmentField
                        register={register}
                        fileInputRef={attachment.fileInputRef}
                        isDragOver={attachment.isDragOver}
                        attachmentName={attachment.attachmentName}
                        error={errors.attachment?.message as string | undefined}
                        submitError={submitError}
                        onFileChange={attachment.onFileChange}
                        onRemoveFile={attachment.onRemoveFile}
                        onDragEnter={attachment.onDragEnter}
                        onDragOver={attachment.onDragOver}
                        onDragLeave={attachment.onDragLeave}
                        onDrop={attachment.onDrop}
                    />

                    <RequestFormActions
                        onClose={onClose}
                        isSubmitting={isSubmitting}
                    />
                </>
            ) : (
                <p className="text-sm text-gray-500">
                    Select Bug or Improvement to continue.
                </p>
            )}
        </form>
    );
};

export default RequestForm;
