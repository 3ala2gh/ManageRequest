export default function Loader() {
    return (
        <div className="flex flex-col items-center justify-center min-w-full w-full  rounded-3xl  mt-1">
            <div className="relative">
                <div className="animate-spin rounded-full h-12 w-12 border-3 border-gray-200 border-t-blue-600"></div>

                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-2 w-2 bg-blue-600 rounded-full"></div>
            </div>

            <p className="text-gray-500 text-sm animate-pulse">Loading ...</p>
        </div>
    );
}
