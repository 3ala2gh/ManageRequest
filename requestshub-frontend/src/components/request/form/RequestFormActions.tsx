type Props = {
  onClose: () => void;
  isSubmitting: boolean;
};

const RequestFormActions = ({ onClose, isSubmitting }: Props) => {
  return (
    <div className="flex justify-end gap-3 pt-4 border-t">
      <button
        type="button"
        onClick={onClose}
        disabled={isSubmitting}
        className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50"
      >
        Cancel
      </button>

      <button
        type="submit"
        disabled={isSubmitting}
        className="px-6 py-2.5 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isSubmitting ? "Submitting..." : "Submit Request"}
      </button>
    </div>
  );
};

export default RequestFormActions;
