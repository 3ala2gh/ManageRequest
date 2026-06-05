import { Icons } from '../../Svg/Icons';

type Props = {
    page: number;
    totalPages: number;
    onPageChange: (page: number) => void;
};

export default function PaginationControls({
    page,
    totalPages,
    onPageChange,
}: Props) {
    return (
        <div className="flex items-center justify-center gap-2">
            <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(Math.max(1, page - 1))}
                className="cursor-pointer p-2 rounded-lg border border-gray-300 bg-white text-gray-600 transition-all hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
            >
                <Icons.ArrowLeft />
            </button>
            <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (num) => (
                        <button
                            key={num}
                            onClick={() => onPageChange(num)}
                            className={`cursor-pointer h-9 rounded-lg text-sm font-medium transition-all p-2 ${
                                page === num
                                    ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                                    : 'bg-white border border-gray-300 text-gray-600 hover:border-blue-400 hover:text-blue-600'
                            }`}
                        >
                            {num}
                        </button>
                    ),
                )}
            </div>
            <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                className="cursor-pointer p-2 rounded-lg border border-gray-300 bg-white text-gray-600 transition-all hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
            >
                <Icons.ArrowRight />
            </button>
        </div>
    );
}
