import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { 
  User, 
  Clock, 
  DollarSign, 
  ListTodo, 
  Coffee,
  Play,
  CheckCircle
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { formatCurrency, formatTime, formatDuration, BREAK_TYPES, TASK_STATUSES } from "@/lib/constants";
import GeofenceModal from "@/components/modals/geofence-modal";
import EmergencyModal from "@/components/modals/emergency-modal";
import { useState } from "react";
import type { Task, Attendance, Payroll, Break } from "@shared/schema";

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showGeofenceModal, setShowGeofenceModal] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [geofenceAction, setGeofenceAction] = useState<string>("");

  // Fetch user tasks
  const { data: tasksData } = useQuery({
    queryKey: ["/api/tasks/my-tasks"],
    enabled: !!user,
  });

  // Fetch attendance status
  const { data: attendanceData } = useQuery({
    queryKey: ["/api/attendance/status"],
    enabled: !!user,
  });

  // Fetch payroll data
  const { data: payrollData } = useQuery({
    queryKey: ["/api/payroll/current"],
    enabled: !!user,
  });

  // Fetch active break
  const { data: activeBreakData } = useQuery({
    queryKey: ["/api/breaks/active"],
    enabled: !!user,
  });

  // Fetch break history
  const { data: breakHistoryData } = useQuery({
    queryKey: ["/api/breaks/history"],
    enabled: !!user,
  });

  // Clock in mutation
  const clockInMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/attendance/clock-in"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/attendance/status"] });
      toast({ title: "Success", description: "Clocked in successfully" });
    },
  });

  // Clock out mutation
  const clockOutMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/attendance/clock-out"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/attendance/status"] });
      toast({ title: "Success", description: "Clocked out successfully" });
    },
  });

  // Update task progress mutation
  const updateTaskMutation = useMutation({
    mutationFn: ({ taskId, progress }: { taskId: string; progress: number }) =>
      apiRequest("PATCH", `/api/tasks/${taskId}`, { progress }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks/my-tasks"] });
    },
  });

  // Start break mutation
  const startBreakMutation = useMutation({
    mutationFn: (data: { type: string; justification?: string }) =>
      apiRequest("POST", "/api/breaks/start", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/breaks/active"] });
      queryClient.invalidateQueries({ queryKey: ["/api/breaks/history"] });
      toast({ title: "Success", description: "Break started" });
    },
  });

  // End break mutation
  const endBreakMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/breaks/end"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/breaks/active"] });
      queryClient.invalidateQueries({ queryKey: ["/api/breaks/history"] });
      toast({ title: "Success", description: "Break ended" });
    },
  });

  const tasks: Task[] = (tasksData as any)?.tasks || [];
  const attendance: Attendance | null = (attendanceData as any)?.attendance || null;
  const payroll: Payroll | null = (payrollData as any)?.payroll || null;
  const activeBreak: Break | null = (activeBreakData as any)?.break || null;
  const breakHistory: Break[] = (breakHistoryData as any)?.breaks || [];

  const handleClockAction = (action: "clock-in" | "clock-out") => {
    setGeofenceAction(action);
    setShowGeofenceModal(true);
  };

  const handleGeofenceConfirm = () => {
    if (geofenceAction === "clock-in") {
      clockInMutation.mutate();
    } else if (geofenceAction === "clock-out") {
      clockOutMutation.mutate();
    }
    setShowGeofenceModal(false);
  };

  const handleBreakStart = (type: string) => {
    if (type === "emergency") {
      setShowEmergencyModal(true);
    } else {
      startBreakMutation.mutate({ type });
    }
  };

  const handleEmergencyBreakConfirm = (justification: string) => {
    startBreakMutation.mutate({ type: "emergency", justification });
    setShowEmergencyModal(false);
  };

  const handleTaskProgressUpdate = (taskId: string, progress: number) => {
    updateTaskMutation.mutate({ taskId, progress });
  };

  const pendingTasksCount = tasks.filter(task => task.status !== "done").length;

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <User className="w-5 h-5 text-primary mr-2" />
            <CardTitle className="text-lg text-slate-100">Profile</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <div className="w-20 h-20 bg-slate-600 rounded-full mx-auto mb-4 flex items-center justify-center">
              <User className="w-10 h-10 text-slate-300" />
            </div>
            <h4 className="text-xl font-bold text-slate-100">{user.fullName}</h4>
            <p className="text-slate-400 mb-2">{user.position}</p>
            <Badge className="bg-emerald-500/20 text-emerald-300">
              {user.department}
            </Badge>
          </CardContent>
        </Card>

        {/* Attendance Card */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <Clock className="w-5 h-5 text-emerald-500 mr-2" />
            <CardTitle className="text-lg text-slate-100">Attendance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <p className="text-sm text-slate-400 mb-2">Current Status</p>
              <Badge 
                className={`${
                  attendance?.status === "clocked_in" 
                    ? "bg-emerald-500/20 text-emerald-300" 
                    : "bg-red-500/20 text-red-300"
                }`}
              >
                {attendance?.status === "clocked_in" ? "Clocked In" : "Clocked Out"}
              </Badge>
              {attendance?.clockIn && (
                <p className="text-xs text-slate-400 mt-2">
                  Last clock-in: {formatTime(new Date(attendance.clockIn))}
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                onClick={() => handleClockAction("clock-in")}
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                disabled={clockInMutation.isPending}
              >
                Clock In
              </Button>
              <Button
                onClick={() => handleClockAction("clock-out")}
                className="bg-red-600 hover:bg-red-700 text-white"
                disabled={clockOutMutation.isPending}
              >
                Clock Out
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Payroll Card */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <DollarSign className="w-5 h-5 text-amber-500 mr-2" />
            <CardTitle className="text-lg text-slate-100">Payroll</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-100">
                {payroll ? formatCurrency(payroll.estimatedAmount) : "₦0"}
              </p>
              <p className="text-sm text-slate-400">Estimated This Period</p>
            </div>
            {payroll && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Base Salary</span>
                  <span className="text-slate-100">{formatCurrency(payroll.baseSalary)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-emerald-400">Bonuses</span>
                  <span className="text-emerald-400">+{formatCurrency(payroll.bonuses)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-red-400">Deductions</span>
                  <span className="text-red-400">-{formatCurrency(payroll.deductions)}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Task Management Card */}
        <Card className="bg-slate-800 border-slate-700 lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="flex items-center">
              <ListTodo className="w-5 h-5 text-blue-500 mr-2" />
              <CardTitle className="text-lg text-slate-100">Task Management</CardTitle>
            </div>
            <Badge className="bg-blue-500/20 text-blue-300">
              {pendingTasksCount} Pending
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            {tasks.length > 0 ? (
              tasks.map((task) => (
                <div key={task.id} className="bg-slate-700/50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-slate-100">{task.title}</h4>
                    <Badge
                      className={`${
                        task.status === "done"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : task.status === "in_progress"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-slate-500/20 text-slate-300"
                      }`}
                    >
                      {TASK_STATUSES[task.status as keyof typeof TASK_STATUSES]}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-400 mb-3">Due: {task.deadline}</p>
                  
                  {task.status === "todo" ? (
                    <Button 
                      className="w-full bg-blue-600 hover:bg-blue-700"
                      onClick={() => handleTaskProgressUpdate(task.id, 10)}
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Start Task
                    </Button>
                  ) : task.status === "in_progress" ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-400">Progress</span>
                        <span className="text-slate-100">{task.progress}%</span>
                      </div>
                      <Progress value={task.progress} className="h-2" />
                      <Slider
                        value={[task.progress]}
                        onValueChange={([value]) => handleTaskProgressUpdate(task.id, value)}
                        max={100}
                        step={5}
                        className="slider"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center text-emerald-400">
                      <CheckCircle className="w-4 h-4 mr-2" />
                      <span className="text-sm">Completed</span>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p className="text-slate-400 text-center py-8">No tasks assigned</p>
            )}
          </CardContent>
        </Card>

        {/* Break Management Card */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <Coffee className="w-5 h-5 text-orange-500 mr-2" />
            <CardTitle className="text-lg text-slate-100">Break Management</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              {activeBreak ? (
                <>
                  <div className="text-2xl font-bold text-orange-400 mb-2">
                    {/* Timer would be calculated client-side */}
                    00:15:30
                  </div>
                  <p className="text-sm text-slate-400">
                    {BREAK_TYPES[activeBreak.type as keyof typeof BREAK_TYPES]} break active
                  </p>
                </>
              ) : (
                <>
                  <div className="text-2xl font-bold text-slate-500 mb-2">00:00:00</div>
                  <p className="text-sm text-slate-400">No active break</p>
                </>
              )}
            </div>
            
            {activeBreak ? (
              <Button
                onClick={() => endBreakMutation.mutate()}
                className="w-full bg-gray-600 hover:bg-gray-700"
                disabled={endBreakMutation.isPending}
              >
                End Break
              </Button>
            ) : (
              <div className="grid grid-cols-1 gap-2">
                <Button
                  onClick={() => handleBreakStart("restroom")}
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={startBreakMutation.isPending}
                >
                  Restroom
                </Button>
                <Button
                  onClick={() => handleBreakStart("lunch")}
                  className="bg-emerald-600 hover:bg-emerald-700"
                  disabled={startBreakMutation.isPending}
                >
                  Lunch
                </Button>
                <Button
                  onClick={() => handleBreakStart("emergency")}
                  className="bg-red-600 hover:bg-red-700"
                  disabled={startBreakMutation.isPending}
                >
                  Emergency
                </Button>
              </div>
            )}
            
            {breakHistory.length > 0 && (
              <div className="bg-slate-700/50 rounded-lg p-3">
                <h4 className="text-sm font-medium text-slate-100 mb-2">Today's Break History</h4>
                <div className="space-y-1 text-xs text-slate-400">
                  {breakHistory.map((breakItem) => (
                    <div key={breakItem.id} className="flex justify-between">
                      <span>{BREAK_TYPES[breakItem.type as keyof typeof BREAK_TYPES]}</span>
                      <span>{breakItem.duration ? formatDuration(breakItem.duration) : "Active"}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <GeofenceModal
        isOpen={showGeofenceModal}
        onClose={() => setShowGeofenceModal(false)}
        onConfirm={handleGeofenceConfirm}
        action={geofenceAction}
      />

      <EmergencyModal
        isOpen={showEmergencyModal}
        onClose={() => setShowEmergencyModal(false)}
        onConfirm={handleEmergencyBreakConfirm}
      />
    </div>
  );
}
