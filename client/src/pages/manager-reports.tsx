import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, BarChart3 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function ManagerReports() {
  const { toast } = useToast();

  // Export payroll CSV mutation
  const exportPayrollMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/reports/payroll", {
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("Failed to generate payroll report");
      }
      return response.blob();
    },
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `payroll-report-${new Date().toISOString().slice(0, 7)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast({
        title: "Success",
        description: "Payroll report downloaded successfully",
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

  // Export attendance PDF mutation
  const exportAttendanceMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/reports/attendance", {
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("Failed to generate attendance report");
      }
      return response.blob();
    },
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `attendance-report-${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast({
        title: "Success",
        description: "Attendance report downloaded successfully",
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

  // Generate performance report (placeholder)
  const generatePerformanceReport = () => {
    toast({
      title: "Feature Coming Soon",
      description: "Performance report generation will be available in the next update",
    });
  };

  const reports = [
    {
      title: "Payroll Report",
      description: "Export payroll data as CSV",
      icon: FileText,
      color: "bg-emerald-500/20",
      iconColor: "text-emerald-400",
      buttonColor: "bg-emerald-600 hover:bg-emerald-700",
      action: () => exportPayrollMutation.mutate(),
      loading: exportPayrollMutation.isPending,
    },
    {
      title: "Attendance Report",
      description: "Export attendance data as PDF",
      icon: Download,
      color: "bg-red-500/20",
      iconColor: "text-red-400",
      buttonColor: "bg-red-600 hover:bg-red-700",
      action: () => exportAttendanceMutation.mutate(),
      loading: exportAttendanceMutation.isPending,
    },
    {
      title: "Performance Report",
      description: "Generate performance analytics",
      icon: BarChart3,
      color: "bg-blue-500/20",
      iconColor: "text-blue-400",
      buttonColor: "bg-blue-600 hover:bg-blue-700",
      action: generatePerformanceReport,
      loading: false,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report, index) => {
          const Icon = report.icon;
          return (
            <Card key={index} className="bg-slate-800 border-slate-700">
              <CardHeader>
                <div className="flex items-center space-x-4 mb-4">
                  <div className={`p-3 ${report.color} rounded-lg`}>
                    <Icon className={`${report.iconColor} text-xl w-6 h-6`} />
                  </div>
                  <div>
                    <CardTitle className="text-lg text-slate-100">{report.title}</CardTitle>
                    <p className="text-sm text-slate-400">{report.description}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={report.action}
                  disabled={report.loading}
                  className={`w-full ${report.buttonColor} text-white`}
                >
                  <Download className="w-4 h-4 mr-2" />
                  {report.loading ? "Generating..." : 
                   report.title === "Performance Report" ? "Generate Report" : "Export"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Report History */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-lg text-slate-100">Recent Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-700/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <FileText className="w-5 h-5 text-emerald-400" />
                <div>
                  <p className="text-sm font-medium text-slate-100">Payroll Report - December 2023</p>
                  <p className="text-xs text-slate-400">Generated on Dec 11, 2023</p>
                </div>
              </div>
              <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-300/30">Completed</Badge>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-700/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Download className="w-5 h-5 text-red-400" />
                <div>
                  <p className="text-sm font-medium text-slate-100">Attendance Report - November 2023</p>
                  <p className="text-xs text-slate-400">Generated on Nov 30, 2023</p>
                </div>
              </div>
              <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-300/30">Completed</Badge>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-700/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <BarChart3 className="w-5 h-5 text-blue-400" />
                <div>
                  <p className="text-sm font-medium text-slate-100">Performance Report - Q3 2023</p>
                  <p className="text-xs text-slate-400">Generated on Oct 15, 2023</p>
                </div>
              </div>
              <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-300/30">Completed</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
