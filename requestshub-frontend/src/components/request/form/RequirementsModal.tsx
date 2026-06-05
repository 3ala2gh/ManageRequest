import { useState } from 'react';
import { Clock } from 'lucide-react';
import Modal from '../../ui/Modal';
import RequirementsActivity from './RequirementsActivity';
import RequirementsForm from './RequirementsForm';
import { useRequestID } from '../../../Hooks/Request/useRequestID';

type Props = {
    isOpen: boolean;
    onClose: () => void;
    requestId: number | null;
};

const RequirementsModal = ({ isOpen, onClose, requestId }: Props) => {
    const [activeTab, setActiveTab] = useState<'details' | 'activity'>(
        'details',
    );
    const { data, isLoading, isError } = useRequestID(requestId as number);

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            subtitle={data ? `REQ-${data.id}` : 'Requirements'}
            title={data?.requestTitle}
            size="xl"
        >
            <div className="border-b border-gray-200 px-6">
                <div className="flex gap-6">
                    <button
                        type="button"
                        onClick={() => setActiveTab('details')}
                        className={`pb-3 font-medium transition-colors ${
                            activeTab === 'details'
                                ? 'border-b-2 border-blue-600 text-blue-600'
                                : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        Details
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('activity')}
                        className={`flex items-center gap-2 pb-3 font-medium transition-colors ${
                            activeTab === 'activity'
                                ? 'border-b-2 border-blue-600 text-blue-600'
                                : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        <Clock className="h-4 w-4" />
                        Activity & History
                    </button>
                </div>
            </div>

            {isLoading ? (
                <div className="text-gray-600">Loading...</div>
            ) : isError ? (
                <div className="text-red-600">Failed to load request.</div>
            ) : data && activeTab === 'details' ? (
                <RequirementsForm request={data} />
            ) : data ? (
                <RequirementsActivity request={data} />
            ) : null}
        </Modal>
    );
};

export default RequirementsModal;
