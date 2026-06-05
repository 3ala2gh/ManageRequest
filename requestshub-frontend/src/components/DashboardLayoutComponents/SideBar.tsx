import { Icons } from '../../Svg/Icons';
import { SideBarProps } from '../../Types/SideBar/SideBarProps';
import BottomButtons from './BottomButtons';
import NavigationSection from './NavigationSection';
import Logo from '../../../src/assets/REQHUB.svg';

export default function SideBar({
    isSidebarOpen,
    setIsSidebarOpen,
}: SideBarProps) {
    return (
        <>
            <div
                className={`fixed inset-y-0 left-0 z-30 bg-white transition-[transform,width] duration-300 ease-out will-change-transform flex flex-col border-r border-gray-50 shadow-sm font-sans lg:static lg:translate-x-0 
                ${isSidebarOpen ? 'translate-x-0 w-72' : '-translate-x-full lg:translate-x-0 lg:w-24'}`}
            >
                {/* Header Section */}
                <div className="p-4 h-24 flex items-center justify-between border-b-2 border-gray-50">
                    <div
                        className={`flex items-center overflow-hidden transition-[opacity,transform,max-width] duration-300 ease-out
                        ${isSidebarOpen ? 'max-w-55 opacity-100 translate-x-0' : 'max-w-0 opacity-0 -translate-x-2'}`}
                    >
                        {/* Logo */}
                        <span className="w-12 font-semibold text-slate-400 px-2 ml-0.5 tracking-widest uppercase">
                            <img
                                className="w-full"
                                src={Logo}
                                alt="REQHUB Logo"
                                title="REQHUB"
                            />
                        </span>

                        {/* Title */}
                        <span className="font-bold text-xl tracking-tight text-slate-800 px-2 uppercase">
                            ReqHub
                        </span>
                    </div>

                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="p-2.5 hover:bg-slate-100 cursor-pointer rounded-xl text-gray-400 hover:text-slate-800 transition-colors"
                    >
                        {isSidebarOpen ? <Icons.X /> : <Icons.Menu />}
                    </button>
                </div>

                {/* Navigation and Bottom Content */}
                <div className="flex flex-col h-full justify-between">
                    <NavigationSection isSidebarOpen={isSidebarOpen} />

                    <div className="mb-4 mt-6 px-4 space-y-3 border-t-2 border-gray-50 pt-6">
                        <BottomButtons
                            isSidebarOpen={isSidebarOpen}
                            setIsSidebarOpen={setIsSidebarOpen}
                        />
                    </div>
                </div>
            </div>
        </>
    );
}
