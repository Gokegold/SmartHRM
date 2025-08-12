import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Clock, AlertTriangle, Award, UserPlus, FileText, Settings, Plus } from "lucide-react";
import { useLocation } from "wouter";
import { formatCurrency } from "@/lib/constants";

export default function ManagerDashboard() {
  const [, setLocation] = useLocation();

  // Fetch dashboard metrics
  const { data: metricsData } = useQuery({
    queryKey: ["/api/dashboard/metrics"],
  });

  const metrics = (metricsData as any)?.metrics || {
    totalEmployees: 0,
    overtimeHours: 0,
    breakViolations: 0,
    bonusesAwarded: "₦0"
  };

  const quickActions = [
    {
      title: "Manage Employees",
      description: "View and manage employee records",
      icon: Users,
      color: "bg-blue-600 hover:bg-blue-700",
      action: () => setLocation("/employees")
    },
    {
      title: "Create Task",
      description: "Assign new tasks to employees",
      icon: Plus,
      color: "bg-emerald-600 hover:bg-emerald-700",
      action: () => setLocation("/tasks")
    },
    {
      title: "Generate Reports",
      description: "Export payroll and attendance data",
      icon: FileText,
      color: "bg-amber-600 hover:bg-amber-700",
      action: () => setLocation("/reports")
    },
    {
      title: "Settings",
      description: "Configure system settings",
      icon: Settings,
      color: "bg-purple-600 hover:bg-purple-700",
      action: () => setLocation("/settings")
    }
  ];

  return (
    <div className="space-y-8">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-blue-500/20 rounded-lg">
                <Users className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-100">{metrics.totalEmployees}</p>
                <p className="text-sm text-slate-400">Total Employees</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-amber-500/20 rounded-lg">
                <Clock className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-100">{metrics.overtimeHours}</p>
                <p className="text-sm text-slate-400">Overtime Hours</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-red-500/20 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-red-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-100">{metrics.breakViolations}</p>
                <p className="text-sm text-slate-400">Break Violations</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-emerald-500/20 rounded-lg">
                <Award className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-100">{metrics.bonusesAwarded}</p>
                <p className="text-sm text-slate-400">Bonuses Awarded</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-lg text-slate-100">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <Button
                  key={index}
                  onClick={action.action}
                  className={`h-auto p-4 flex flex-col items-center space-y-2 ${action.color}`}
                >
                  <Icon className="w-6 h-6 text-white" />
                  <div className="text-center">
                    <p className="font-medium text-white">{action.title}</p>
                    <p className="text-xs text-white/80 mt-1">{action.description}</p>
                  </div>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-lg text-slate-100">Recent Employee Activities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center space-x-3 p-3 bg-slate-700/50 rounded-lg">
                <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm text-slate-100">Adebayo Ogundimu clocked in</p>
                  <p className="text-xs text-slate-400">8:30 AM</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-slate-700/50 rounded-lg">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm text-slate-100">Chinedu Okechukwu completed task</p>
                  <p className="text-xs text-slate-400">2:15 PM</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-slate-700/50 rounded-lg">
                <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm text-slate-100">Fatima Aliyu started lunch break</p>
                  <p className="text-xs text-slate-400">12:30 PM</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-lg text-slate-100">Task Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Total Tasks</span>
                <span className="text-slate-100 font-semibold">24</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">In Progress</span>
                <span className="text-amber-400 font-semibold">8</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Completed</span>
                <span className="text-emerald-400 font-semibold">12</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Pending</span>
                <span className="text-red-400 font-semibold">4</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
