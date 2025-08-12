import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { X } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertTaskSchema } from "@shared/schema";
import { z } from "zod";
import type { User as Employee } from "@shared/schema";

const taskFormSchema = insertTaskSchema.omit({ assignedBy: true }).extend({
  deadline: z.string().min(1, "Deadline is required"),
});

type TaskFormData = z.infer<typeof taskFormSchema>;

interface AssignTaskModalProps {
  employee: Employee | null; // null when creating task for any employee
  isOpen: boolean;
  onClose: () => void;
}

export default function AssignTaskModal({ employee, isOpen, onClose }: AssignTaskModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all employees when no specific employee is selected
  const { data: employeesData } = useQuery({
    queryKey: ["/api/employees"],
    enabled: isOpen && !employee,
  });

  const employees: Employee[] = (employeesData as any)?.employees || [];

  const form = useForm<TaskFormData>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: "",
      description: "",
      assigneeId: employee?.id || "",
      status: "todo",
      progress: 0,
      deadline: "",
    },
  });

  // Create task mutation
  const createTaskMutation = useMutation({
    mutationFn: (data: TaskFormData) => apiRequest("POST", "/api/tasks", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks/my-tasks"] });
      form.reset();
      onClose();
      toast({
        title: "Success",
        description: "Task assigned successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: TaskFormData) => {
    createTaskMutation.mutate(data);
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  // Set minimum date to today
  const today = new Date().toISOString().split('T')[0];

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-slate-800 border-slate-700 max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg text-slate-100">
              {employee ? `Assign Task to ${employee.fullName}` : "Create New Task"}
            </DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              className="text-slate-400 hover:text-slate-100"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-300">Task Title</FormLabel>
                  <FormControl>
                    <Input 
                      {...field}
                      placeholder="Enter task title"
                      className="bg-slate-700 border-slate-600 text-slate-100 placeholder-slate-400"
                    />
                  </FormControl>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-300">Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field}
                      value={field.value || ""}
                      placeholder="Task description..."
                      rows={3}
                      className="bg-slate-700 border-slate-600 text-slate-100 placeholder-slate-400 resize-none"
                    />
                  </FormControl>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />

            {!employee && (
              <FormField
                control={form.control}
                name="assigneeId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-300">Assign To</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-slate-700 border-slate-600 text-slate-100">
                          <SelectValue placeholder="Select employee" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-slate-700 border-slate-600">
                        {employees.map((emp) => (
                          <SelectItem 
                            key={emp.id} 
                            value={emp.id}
                            className="text-slate-100 hover:bg-slate-600"
                          >
                            {emp.fullName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="deadline"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-300">Deadline</FormLabel>
                  <FormControl>
                    <Input 
                      {...field}
                      type="date"
                      min={today}
                      className="bg-slate-700 border-slate-600 text-slate-100"
                    />
                  </FormControl>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />

            <div className="flex space-x-3 pt-4">
              <Button 
                type="submit" 
                className="flex-1 bg-primary hover:bg-primary-600"
                disabled={createTaskMutation.isPending}
              >
                {createTaskMutation.isPending ? "Assigning..." : "Assign Task"}
              </Button>
              <Button 
                type="button" 
                onClick={handleClose}
                variant="outline"
                className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
