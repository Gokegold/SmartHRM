import { Link, useLocation } from "wouter";
import { 
  Users, 
  Home, 
  User, 
  Clock, 
  ListTodo, 
  ChartLine, 
  FileText, 
  Settings, 
  LogOut,
  ArrowRightLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { useIsMobile } from "@/hooks/use-mobile";
import { useState } from "react";

export default function Sidebar() {
  const { user } = useAuth();
  const { mutate: logout } = useLogout();
  const [location] = useLocation();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) return null;

  const isManager = user.role === "manager";
  
  const employeeNavItems = [
    { href: "/", icon: Home, label: "Dashboard" },
    { href: "/profile", icon: User, label: "My Profile" },
    { href: "/tasks", icon: ListTodo, label: "My ListTodo" },
    { href: "/attendance", icon: Clock, label: "Attendance" },
  ];

  const managerNavItems = [
    { href: "/", icon: ChartLine, label: "Dashboard" },
    { href: "/employees", icon: Users, label: "Employees" },
    { href: "/tasks", icon: ListTodo, label: "ListTodo" },
    { href: "/reports", icon: FileText, label: "Reports" },
    { href: "/settings", icon: Settings, label: "Settings" },
  ];

  const navItems = isManager ? managerNavItems : employeeNavItems;

  const sidebarClasses = `fixed inset-y-0 left-0 z-50 w-72 bg-slate-800 border-r border-slate-700 transform transition-transform duration-300 ease-in-out ${
    isMobile ? (isOpen ? "translate-x-0" : "-translate-x-full") : "translate-x-0"
  }`;

  return (
    <>
      {/* Mobile overlay */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Mobile menu button */}
      {isMobile && (
        <Button
          variant="ghost"
          size="icon"
          className="fixed top-4 left-4 z-50 lg:hidden text-slate-100"
          onClick={() => setIsOpen(!isOpen)}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </Button>
      )}

      <aside className={sidebarClasses}>
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Users className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-100">Smart HR</h1>
          </div>
          {isMobile && (
            <Button
              variant="ghost"
              size="icon"
              className="text-slate-400 hover:text-slate-100"
              onClick={() => setIsOpen(false)}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Button>
          )}
        </div>

        {/* User Profile Section */}
        <div className="p-6 border-b border-slate-700">
          <div className="w-12 h-12 bg-slate-600 rounded-full mb-3 flex items-center justify-center">
            <User className="w-6 h-6 text-slate-300" />
          </div>
          <h3 className="font-semibold text-slate-100">{user.fullName}</h3>
          <p className="text-sm text-slate-400">{user.position}</p>
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-2 ${
            isManager 
              ? "bg-amber-500/20 text-amber-300" 
              : "bg-primary/20 text-primary-300"
          }`}>
            {isManager ? "Manager" : "Employee"}
          </span>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? "bg-primary/20 text-primary-300"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-700"
                }`}
                onClick={() => isMobile && setIsOpen(false)}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Role Switch & Logout */}
        <div className="p-4 border-t border-slate-700 space-y-2">
          <Button
            variant="ghost"
            className="w-full justify-start text-amber-300 hover:bg-amber-500/20 hover:text-amber-300"
          >
            <ArrowRightLeft className="w-4 h-4 mr-2" />
            Switch to {isManager ? "Employee" : "Manager"}
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start text-red-300 hover:bg-red-500/20 hover:text-red-300"
            onClick={() => logout()}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </aside>
    </>
  );
}
