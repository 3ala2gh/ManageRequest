import { useState } from 'react';
import RequestModal from '../components/request/RequestModal';

const Home = () => {
    const [open, setOpen] = useState(false);

    return (
        <div className="flex justify-center items-center h-screen">
            <button
                onClick={() => setOpen(true)}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg"
            >
                Submit Requesttttt
            </button>

            <RequestModal isOpen={open} onClose={() => setOpen(false)} />
        </div>
    );
};

export default Home;
