export default function Stats({
    totalClient,
    activeclient,
}: {
    totalClient: number;
    activeclient: number;
}) {
    return (
        <div className="flex gap-3 sm:gap-4">
            <div className="flex-1 lg:flex-none bg-white p-3 md:p-3 rounded-xl border border-gray-100 shadow-sm flex flex-col min-w-[80px] md:min-w-[100px]">
                <span className="text-2xl md:text-2xl font-bold text-gray-800">
                    {totalClient > 0 ? totalClient : 0}
                </span>
                <span className="text-xs md:text-xs text-gray-500 whitespace-nowrap">
                    Total Clients
                </span>
            </div>
            <div className="flex-1 lg:flex-none bg-white p-3 md:p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col min-w-[80px] md:min-w-[100px]">
                <span className="text-2xl md:text-2xl font-bold text-green-600">
                    {activeclient > 0 ? activeclient : 0}
                </span>
                <span className="text-xs md:text-xs text-gray-500 whitespace-nowrap">
                    Active Clients
                </span>
            </div>
        </div>
    );
}
