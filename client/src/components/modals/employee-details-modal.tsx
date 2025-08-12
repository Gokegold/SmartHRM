import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, User, Clock } from "lucide-react";
import { formatTime } from "@/lib/constants";
import type { User as Employee, Task } from "@shared/schema";

interface EmployeeDetailsModalProps {
  employee: Employee;
  isOpen: boolean;
  onClose: () => void;
}

export default function EmployeeDetailsModal({ employee, isOpen, onClose }: EmployeeDetailsModalProps) {
  // Fetch employee's tasks
  const { data: tasksData } = useQuery({
    queryKey: ["/api/tasks/all"],
    enabled: isOpen && !!employee,
  });

  const tasks: Task[] = (tasksData as any)?.tasks?.filter((task: any) => task.assigneeId === employee.id) || [];
  const recentTasks = tasks.slice(0, 3); // Show only 3 most recent tasks

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-800 border-slate-700 max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg text-slate-100">Employee Details</DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-100"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Employee Profile */}
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-slate-600 rounded-full flex items-center justify-center">
              <User className="w-10 h-10 text-slate-300" />
            </div>
            <div>
              <h4 className="text-xl font-bold text-slate-100">{employee.fullName}</h4>
              <p className="text-slate-400">{employee.email}</p>
              <div className="flex items-center space-x-2 mt-2">
                <Badge
                  className={`${
                    employee.isActive
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-amber-500/20 text-amber-300"
                  }`}
                >
                  {employee.isActive ? "Active" : "On Leave"}
                </Badge>
                <Badge className="bg-blue-500/20 text-blue-300">
                  Online
                </Badge>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Profile Information */}
            <div>
              <h5 className="font-medium text-slate-100 mb-3">Profile Information</h5>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Role:</span>
                  <span className="text-slate-100">{employee.position}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Department:</span>
                  <span className="text-slate-100">{employee.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Username:</span>
                  <span className="text-slate-100">{employee.username}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Start Date:</span>
                  <span className="text-slate-100">
                    {employee.createdAt 
                      ? new Date(employee.createdAt).toLocaleDateString()
                      : "N/A"
                    }
                  </span>
                </div>
              </div>
            </div>

            {/* Recent Tasks */}
            <div>
              <h5 className="font-medium text-slate-100 mb-3">Recent Tasks</h5>
              <div className="space-y-2">
                {recentTasks.length > 0 ? (
                  recentTasks.map((task) => (
                    <div key={task.id} className="bg-slate-700/50 rounded-lg p-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-100 truncate max-w-[200px]">
                          {task.title}
                        </span>
                        <Badge
                          className={`text-xs ${
                            task.status === "done"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : task.status === "in_progress"
                              ? "bg-amber-500/20 text-amber-300"
                              : "bg-slate-500/20 text-slate-300"
                          }`}
                        >
                          {task.status === "done" ? "Done" : 
                           task.status === "in_progress" ? "In Progress" : "To Do"}
                        </Badge>
                      </div>
                      {task.deadline && (
                        <p className="text-xs text-slate-400 mt-1">
                          Due: {new Date(task.deadline).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-400">No tasks assigned</p>
                )}
              </div>
            </div>
          </div>

          {/* Performance Summary */}
          <div className="bg-slate-700/30 rounded-lg p-4">
            <h5 className="font-medium text-slate-100 mb-3">Performance Summary</h5>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-blue-400">{tasks.length}</p>
                <p className="text-xs text-slate-400">Total Tasks</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-emerald-400">
                  {tasks.filter(t => t.status === "done").length}
                </p>
                <p className="text-xs text-slate-400">Completed</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-amber-400">
                  {tasks.filter(t => t.status === "in_progress").length}
                </p>
                <p className="text-xs text-slate-400">In Progress</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-400">
                  {tasks.filter(t => t.status === "todo").length}
                </p>
                <p className="text-xs text-slate-400">Pending</p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
