import { Link, useLocation } from 'react-router-dom';

const ResetPasswordStatusCard = () => {
    const location = useLocation();

    const status = location.state?.status;
    const message = location.state?.message;
    const isSuccess = status === 'OK';

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
            <div className="max-w-md w-full">
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8 text-center">
                    {/* Icon */}
                    <div
                        className={`w-12 h-12 mx-auto mb-4 flex items-center justify-center rounded-full ${
                            isSuccess ? 'bg-green-100' : 'bg-red-100'
                        }`}
                    >
                        <span
                            className={`text-xl ${
                                isSuccess ? 'text-green-600' : 'text-red-600'
                            }`}
                        >
                            {isSuccess ? '✓' : '✕'}
                        </span>
                    </div>

                    {/* Title */}
                    <h1 className="text-2xl font-semibold text-gray-900 mb-2">
                        {isSuccess ? 'Sucess' : 'Failed'}
                    </h1>

                    {/* Message */}
                    <p className="text-gray-500 mb-6">{message}</p>

                    {/* Button */}
                    <Link
                        to="/login"
                        className="inline-block w-full px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Back to Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ResetPasswordStatusCard;
