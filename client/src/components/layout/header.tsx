import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { formatTime, formatDate } from "@/lib/constants";
import { useState, useEffect } from "react";

export default function Header() {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, []);

  if (!user) return null;

  return (
    <header className="bg-slate-800 border-b border-slate-700 p-4 lg:p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100">
              {user.role === "manager" ? "Manager Dashboard" : "Dashboard"}
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Welcome back, {user.fullName?.split(' ')[0] || user.username}!
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              className="text-slate-400 hover:text-slate-100"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center text-white">
                3
              </span>
            </Button>
          </div>
          
          <div className="text-right">
            <p className="text-sm font-medium text-slate-100">
              {formatTime(currentTime)}
            </p>
            <p className="text-xs text-slate-400">
              {formatDate(currentTime)}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
