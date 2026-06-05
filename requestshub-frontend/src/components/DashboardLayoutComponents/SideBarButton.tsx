import { NavLink } from 'react-router-dom';
import { SidebarButtonProps } from '../../Types/SideBar/SidebarButtonProps';

export default function SidebarButton({
    icon,
    label,
    isOpen,
    nav,
    onClick,
}: SidebarButtonProps) {
    const content = (
        <>
            <div className="shrink-0">{icon}</div>
            <span
                className={`ml-4 overflow-hidden whitespace-nowrap transition-[max-width,opacity,transform] duration-200 ease-out ${
                    isOpen
                        ? 'max-w-55 opacity-100 translate-x-0'
                        : 'max-w-0 opacity-0 -translate-x-1'
                }`}
            >
                {label}
            </span>
        </>
    );

    return (
        <NavLink
            to={nav}
            aria-label={label}
            title={!isOpen ? label : undefined}
            onClick={(e) => {
                if (onClick) {
                    e.preventDefault();
                    onClick();
                }
            }}
            className={({ isActive }) => `
                relative w-full flex items-center p-3 rounded-xl transition-all duration-200 group cursor-pointer
                ${isActive && nav ? ' text-primaryBlue' : 'text-primaryBlack hover:bg-gray-100 '}
            `}
        >
            {content}
            {!isOpen && (
                <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-md bg-gray-900 px-2 py-1 text-xs text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                    {label}
                </span>
            )}
        </NavLink>
    );
}
