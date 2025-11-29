
import { Outlet } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Sidebar } from "@/components/ui/sidebar";
import { ChatBot } from "@/components/ChatBot";
import Header from "./Header.tsx";
import {
  LayoutDashboard,
  Users,
  BarChart,
  PlusSquare,
  History,
  Warehouse,
  Send,
} from "lucide-react";

const Layout = () => {
  const { user } = useAuth();

  // Define navigation items based on role
  const clinicNavItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Patients", path: "/patients", icon: Users },
    { name: "Analytics", path: "/analytics", icon: BarChart },
    { name: "New Request", path: "/new-request", icon: PlusSquare },
    { name: "My Requests", path: "/my-requests", icon: History },
  ];

  const treasurerNavItems = [
    { name: "Inventory", path: "/inventory", icon: Warehouse },
    { name: "Pending Requests", path: "/pending-requests", icon: Send },
    { name: "Request History", path: "/request-history", icon: History },
  ];

  const navItems = user?.role === "clinic" ? clinicNavItems : treasurerNavItems;

  return (
    <div className="flex min-h-screen">
      <Sidebar navItems={navItems} />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-8">
          <Outlet />
        </main>
      </div>
      <ChatBot />
    </div>
  );
};

export default Layout;
