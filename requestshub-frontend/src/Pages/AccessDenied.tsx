import { Icons } from '../Svg/Icons';

export default function AccessDenied() {
    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
            <div className="max-w-md w-full text-center">
                {/* Animated Icon Container */}
                <div className="flex justify-center mb-8">
                    <div className="relative group">
                        <div className="absolute inset-0 bg-red-100 rounded-full scale-150 blur-2xl opacity-60 group-hover:opacity-100 transition-opacity"></div>
                        <div className="relative p-6 bg-white rounded-3xl shadow-xl shadow-red-100/50 text-red-600 scale-125">
                            <Icons.ShieldLock />
                        </div>
                    </div>
                </div>

                {/* Text Section */}
                <h1 className="text-8xl font-black text-red-600 mb-2 tracking-tighter">
                    403
                </h1>
                <h2 className="text-3xl font-bold text-slate-800 mb-3">
                    Access Denied
                </h2>
                <p className="text-slate-500 mb-10 leading-relaxed text-lg">
                    Oops! You don't have the required permissions to access this
                    area. Please contact your administrator if you believe this
                    is an error.
                </p>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                        onClick={() => window.history.back()}
                        className="inline-flex items-center justify-center px-8 py-3.5 border border-slate-200 text-base font-semibold rounded-2xl text-slate-700 bg-white hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm active:scale-95"
                    >
                        <Icons.ArrowLeft />
                        <span className="ml-2">Go Back</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
