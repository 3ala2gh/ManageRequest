import Modal from '../ui/Modal';
import RequestForm from './RequestForm';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  
};

const RequestModal = ({ isOpen, onClose }: Props) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
  
      title="Submit Request"
      subtitle="Please Submit one task per request."
      size="lg"
    >
      <RequestForm onClose={onClose}  />
    </Modal>
  );
};

export default RequestModal;
