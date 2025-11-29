
import { NavLink } from "react-router-dom";
import { LucideIcon } from "lucide-react";
import logo from '/auroramed-logo.svg';

interface NavItem {
  name: string;
  path: string;
  icon: LucideIcon;
}

interface SidebarProps {
  navItems: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({ navItems }) => {
  return (
    <div className="w-64 bg-gray-100 dark:bg-gray-900 p-4 flex flex-col shadow-inner">
      <div className="mb-8 text-center flex flex-col items-center">
        <img src={logo} alt="AuroraMed Logo" className="h-12 w-12 mb-2" />
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">AuroraMed</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Medical Management System</p>
      </div>
      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center p-3 rounded-lg transition-colors ${
                isActive
                  ? "bg-teal-500 text-white shadow-md"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800"
              }`
            }
          >
            <item.icon className="w-5 h-5 mr-3" />
            <span className="font-medium">{item.name}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
