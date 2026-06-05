import { Icons } from "../../Svg/Icons";

export default function SearchBar({handleChangeSearchInput}: {handleChangeSearchInput: (value: string) => void }) {
  return (
    <div className="relative flex-grow">
      <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
        <Icons.Search />
      </span>
      <input
        onChange={(e) => {

          handleChangeSearchInput(e.target.value);
        }}
        maxLength={30}
        type="text"
        placeholder="Search clients by name, email, or project name"
        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 bg-white shadow-sm"
      />
      
    </div>
  );
}