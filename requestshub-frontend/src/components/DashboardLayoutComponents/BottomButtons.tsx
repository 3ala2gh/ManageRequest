import { useNavigate } from 'react-router-dom';
import SidebarButton from './SideBarButton';
import { Icons } from '../../Svg/Icons';
import { SideBarProps } from '../../Types/SideBar/SideBarProps';
import { useAuth } from '../../Hooks/useAuth';
import { useUser } from '../../context/GetMeContext';

export default function BottomButtons({
    isSidebarOpen,
    setIsSidebarOpen,
}: SideBarProps) {
    const navigate = useNavigate();
    const { resetAuth } = useAuth();
    const { setUser } = useUser();

    const handleLogout = () => {
        resetAuth();

        sessionStorage.removeItem('role');

        sessionStorage.removeItem('isFirstLogin');

        sessionStorage.removeItem('accessToken');

        sessionStorage.removeItem('me');

        setUser(null);

        setIsSidebarOpen(false);

        navigate('/login', { replace: true });
    };

    return (
        <div className="space-y-1 mt-auto border-t border-gray-100 pt-2">
            <SidebarButton
                nav="/setting"
                icon={<Icons.Settings />}
                label="Account Settings"
                isOpen={isSidebarOpen}
            />

            <SidebarButton
                onClick={handleLogout}
                nav=""
                icon={<Icons.Logout />}
                label="Logout"
                isOpen={isSidebarOpen}
            />
        </div>
    );
}
