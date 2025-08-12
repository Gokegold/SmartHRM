import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Plus, Trash2, MapPin } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertGeofenceSchema, insertDepartmentSchema, insertRoleSchema } from "@shared/schema";
import { z } from "zod";
import type { Geofence, Department, Role } from "@shared/schema";

const geofenceFormSchema = insertGeofenceSchema.extend({
  latitude: z.string().min(1, "Latitude is required"),
  longitude: z.string().min(1, "Longitude is required"),
  radius: z.number().min(1, "Radius must be at least 1 meter"),
});

const departmentFormSchema = insertDepartmentSchema;
const roleFormSchema = insertRoleSchema;

type GeofenceFormData = z.infer<typeof geofenceFormSchema>;
type DepartmentFormData = z.infer<typeof departmentFormSchema>;
type RoleFormData = z.infer<typeof roleFormSchema>;

export default function ManagerSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newDepartment, setNewDepartment] = useState("");
  const [newRole, setNewRole] = useState("");

  // Fetch geofences
  const { data: geofencesData } = useQuery({
    queryKey: ["/api/geofences"],
  });

  // Fetch departments
  const { data: departmentsData } = useQuery({
    queryKey: ["/api/departments"],
  });

  // Fetch roles
  const { data: rolesData } = useQuery({
    queryKey: ["/api/roles"],
  });

  const geofences: Geofence[] = (geofencesData as any)?.geofences || [];
  const departments: Department[] = (departmentsData as any)?.departments || [];
  const roles: Role[] = (rolesData as any)?.roles || [];

  // Geofence form
  const geofenceForm = useForm<GeofenceFormData>({
    resolver: zodResolver(geofenceFormSchema),
    defaultValues: {
      name: "",
      latitude: "",
      longitude: "",
      radius: 100,
    },
  });

  // Create geofence mutation
  const createGeofenceMutation = useMutation({
    mutationFn: (data: GeofenceFormData) => apiRequest("POST", "/api/geofences", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/geofences"] });
      geofenceForm.reset();
      toast({
        title: "Success",
        description: "Geofence created successfully",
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

  // Delete geofence mutation
  const deleteGeofenceMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/geofences/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/geofences"] });
      toast({
        title: "Success",
        description: "Geofence deleted successfully",
      });
    },
  });

  // Create department mutation
  const createDepartmentMutation = useMutation({
    mutationFn: (data: DepartmentFormData) => apiRequest("POST", "/api/departments", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/departments"] });
      setNewDepartment("");
      toast({
        title: "Success",
        description: "Department created successfully",
      });
    },
  });

  // Delete department mutation
  const deleteDepartmentMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/departments/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/departments"] });
      toast({
        title: "Success",
        description: "Department deleted successfully",
      });
    },
  });

  // Create role mutation
  const createRoleMutation = useMutation({
    mutationFn: (data: RoleFormData) => apiRequest("POST", "/api/roles", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/roles"] });
      setNewRole("");
      toast({
        title: "Success",
        description: "Role created successfully",
      });
    },
  });

  // Delete role mutation
  const deleteRoleMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/roles/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/roles"] });
      toast({
        title: "Success",
        description: "Role deleted successfully",
      });
    },
  });

  const onSubmitGeofence = (data: GeofenceFormData) => {
    createGeofenceMutation.mutate(data);
  };

  const handleCreateDepartment = () => {
    if (newDepartment.trim()) {
      createDepartmentMutation.mutate({ name: newDepartment.trim() });
    }
  };

  const handleCreateRole = () => {
    if (newRole.trim()) {
      createRoleMutation.mutate({ name: newRole.trim(), departmentId: null });
    }
  };

  return (
    <div className="space-y-6">
      {/* Geofence Settings */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-lg text-slate-100 flex items-center">
            <MapPin className="w-5 h-5 mr-2" />
            Geofence Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Form {...geofenceForm}>
            <form onSubmit={geofenceForm.handleSubmit(onSubmitGeofence)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={geofenceForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-slate-300">Location Name</FormLabel>
                      <FormControl>
                        <Input 
                          {...field}
                          placeholder="Main Office"
                          className="bg-slate-700 border-slate-600 text-slate-100 placeholder-slate-400"
                        />
                      </FormControl>
                      <FormMessage className="text-red-400" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={geofenceForm.control}
                  name="radius"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-slate-300">Radius (meters)</FormLabel>
                      <FormControl>
                        <Input 
                          {...field}
                          type="number"
                          placeholder="100"
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          className="bg-slate-700 border-slate-600 text-slate-100 placeholder-slate-400"
                        />
                      </FormControl>
                      <FormMessage className="text-red-400" />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={geofenceForm.control}
                  name="latitude"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-slate-300">Latitude</FormLabel>
                      <FormControl>
                        <Input 
                          {...field}
                          placeholder="6.5244"
                          className="bg-slate-700 border-slate-600 text-slate-100 placeholder-slate-400"
                        />
                      </FormControl>
                      <FormMessage className="text-red-400" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={geofenceForm.control}
                  name="longitude"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-slate-300">Longitude</FormLabel>
                      <FormControl>
                        <Input 
                          {...field}
                          placeholder="3.3792"
                          className="bg-slate-700 border-slate-600 text-slate-100 placeholder-slate-400"
                        />
                      </FormControl>
                      <FormMessage className="text-red-400" />
                    </FormItem>
                  )}
                />
              </div>
              <Button 
                type="submit" 
                className="bg-primary hover:bg-primary-600"
                disabled={createGeofenceMutation.isPending}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Geofence
              </Button>
            </form>
          </Form>

          {/* Existing Geofences */}
          {geofences.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-md font-medium text-slate-200">Existing Geofences</h4>
              {geofences.map((geofence) => (
                <div key={geofence.id} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
                  <div>
                    <span className="text-slate-100 font-medium">{geofence.name}</span>
                    <p className="text-xs text-slate-400">
                      {geofence.latitude}, {geofence.longitude} • {geofence.radius}m radius
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deleteGeofenceMutation.mutate(geofence.id)}
                    className="border-red-600 text-red-400 hover:bg-red-600/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Departments & Roles */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-lg text-slate-100">Departments & Roles</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Departments */}
            <div>
              <h4 className="text-md font-medium text-slate-200 mb-3">Departments</h4>
              <div className="space-y-2 mb-4">
                {departments.map((department) => (
                  <div key={department.id} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
                    <span className="text-slate-100">{department.name}</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteDepartmentMutation.mutate(department.id)}
                      className="border-red-600 text-red-400 hover:bg-red-600/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
              <div className="flex space-x-2">
                <Input
                  value={newDepartment}
                  onChange={(e) => setNewDepartment(e.target.value)}
                  placeholder="New department"
                  className="flex-1 bg-slate-700 border-slate-600 text-slate-100 placeholder-slate-400"
                />
                <Button 
                  onClick={handleCreateDepartment}
                  disabled={!newDepartment.trim() || createDepartmentMutation.isPending}
                  className="bg-primary hover:bg-primary-600"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Roles */}
            <div>
              <h4 className="text-md font-medium text-slate-200 mb-3">Roles</h4>
              <div className="space-y-2 mb-4">
                {roles.map((role) => (
                  <div key={role.id} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
                    <span className="text-slate-100">{role.name}</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteRoleMutation.mutate(role.id)}
                      className="border-red-600 text-red-400 hover:bg-red-600/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
              <div className="flex space-x-2">
                <Input
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="New role"
                  className="flex-1 bg-slate-700 border-slate-600 text-slate-100 placeholder-slate-400"
                />
                <Button 
                  onClick={handleCreateRole}
                  disabled={!newRole.trim() || createRoleMutation.isPending}
                  className="bg-primary hover:bg-primary-600"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
