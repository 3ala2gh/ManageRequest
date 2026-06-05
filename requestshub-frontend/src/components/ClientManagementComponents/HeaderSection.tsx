import { FaChevronDown } from "react-icons/fa";
import { HeaderProps } from "../../Types/clientManagmentTypes/HeaderProps";
import SearchBar from "./SearchBar";
import Stats from "./Stats";

export default function HeaderSection({ handleChangeSearchInput, activeClient,totalClient ,handlechangePageSize,PageSize}: HeaderProps) {
  const options = [10, 25, 50, 100];
  return (
   <div>
     <div className="flex flex-col lg:flex-row gap-4 mb-2 items-stretch lg:items-center">
      <SearchBar handleChangeSearchInput={handleChangeSearchInput} />
      
      <Stats 
        totalClient={totalClient} 
        
        activeclient={activeClient} 
      />
    </div>
  <div className="flex justify-end items-center gap-3 mb-4">
      
      <div className="relative group">
        <select
          id="pageSize"
          value={PageSize}
          onChange={(e) => handlechangePageSize(Number(e.target.value))}
          className="appearance-none cursor-pointer w-20 bg-white border border-gray-200 text-gray-700 py-1.5 px-3 pr-2 rounded-lg text-sm font-medium
                     transition-all duration-200 ease-in-out
                     hover:border-blue-400 hover:bg-gray-50
                     focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        >
          {options.map((size) => (
            <option key={size} value={size} className="bg-white text-gray-900">
              {size}
            </option>
          ))}
        </select>
        
        
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400 group-hover:text-blue-500">
          <FaChevronDown size={14} />
        </div>
      </div>
    </div>
   </div>
  );
}