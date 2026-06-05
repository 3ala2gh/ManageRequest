interface headerProps {
    title : string ;
    subTitle: string ;
    onSumbitClick : ()=> void
}

const DashBoardHeader : React.FC <headerProps> =({
title, 
subTitle,
onSumbitClick,
})=>{
    return (
<div className="flex justify-between items-center p-5 px-7 bg-white border border-secondaryBlack  w-full ">
{/* Left side */}
      <div>
        <h1 className="m-0 text-xl font-bold text-primaryBlack">
          {title}
        </h1>
        <p className="mt-1 text-sm text-secondaryBlack">
          {subTitle}
        </p>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">

        {/* Submit button */}
        <button
          onClick={onSumbitClick}
          className="bg-primaryBlack text-white px-4 py-2 rounded-lg font-medium cursor-pointer hover:bg-secondary-black"
        >
         + Submit Request
        </button>
</div>
</div>

    )
}
export default DashBoardHeader; 