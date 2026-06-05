import { Icons } from "../../Svg/Icons";
import { PaginationProps } from "../../Types/clientManagmentTypes/PaginationProps";


export default function Paginations({ 
  page, 
  hasNextPage, 
  handleChangePageNumber, 
  totalClient,
  PageSize
}: PaginationProps ) {
  const totalPages = Math.ceil(totalClient / PageSize);

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex items-center justify-center gap-2 py-4">
      <button
        onClick={() => handleChangePageNumber(page - 1)}
        disabled={page === 1}
        className="cursor-pointer p-2 rounded-lg border border-gray-300 bg-white text-gray-600 transition-all hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
      >
        <Icons.ArrowLeft />
      </button>


      <div className="flex items-center gap-1">
        {pageNumbers.map((num) => (
          <button
            key={num}
            onClick={() => handleChangePageNumber(num)}
            className={`cursor-pointer h-9 rounded-lg text-sm font-medium transition-all p-2
              ${page === num 
                ? "bg-blue-600 text-white shadow-md shadow-blue-200" 
                : "bg-white border border-gray-300 text-gray-600 hover:border-blue-400 hover:text-blue-600"
              }`}
          >
            {num}
          </button>
        ))}
      </div>

  
      <button
        onClick={() => handleChangePageNumber(page + 1)}
        disabled={!hasNextPage || page === totalPages}
        className="cursor-pointer p-2 rounded-lg border border-gray-300 bg-white text-gray-600 transition-all hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
      >
        <Icons.ArrowRight  />
      </button>
    </div>
  );
}