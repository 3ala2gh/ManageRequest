import { TeamsManagementItem } from '../../Pages/TeamsManagement';
import Modal from '../ui/Modal';
import TeamViewForm from './TeamViewForm';

type Props = {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    subtitle: string;
    selectedTeam: TeamsManagementItem | null;
};

const TeamViewModal = ({
    isOpen,
    onClose,
    title,
    subtitle,
    selectedTeam,
}: Props) => {
    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={title}
            subtitle={subtitle}
            size="xl"
        >
            <TeamViewForm selectedTeam={selectedTeam} />
        </Modal>
    );
};

export default TeamViewModal;
