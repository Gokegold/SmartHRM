import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { loginSchema, insertTaskSchema, insertBreakSchema, insertDepartmentSchema, insertRoleSchema, insertGeofenceSchema } from "@shared/schema";
import { z } from "zod";
import "./types"; // Import session types

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password, role } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      if (!user || user.password !== password || user.role !== role) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.userId = user.id;
      req.session.userRole = user.role;
      
      res.json({ 
        user: { 
          id: user.id, 
          username: user.username, 
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          department: user.department,
          position: user.position,
          avatar: user.avatar,
          isActive: user.isActive
        } 
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ 
      user: { 
        id: user.id, 
        username: user.username, 
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        department: user.department,
        position: user.position,
        avatar: user.avatar,
        isActive: user.isActive
      } 
    });
  });

  // Attendance routes
  app.post("/api/attendance/clock-in", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const today = new Date().toISOString().split('T')[0];
    let attendance = await storage.getAttendance(req.session.userId, today);
    
    if (!attendance) {
      attendance = await storage.createAttendance({
        userId: req.session.userId,
        clockIn: new Date(),
        clockOut: null,
        date: today,
        status: "clocked_in"
      });
    } else {
      attendance = await storage.updateAttendance(attendance.id, {
        clockIn: new Date(),
        status: "clocked_in"
      });
    }

    res.json({ attendance });
  });

  app.post("/api/attendance/clock-out", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const today = new Date().toISOString().split('T')[0];
    const attendance = await storage.getAttendance(req.session.userId, today);
    
    if (!attendance) {
      return res.status(404).json({ message: "No clock-in record found" });
    }

    const updatedAttendance = await storage.updateAttendance(attendance.id, {
      clockOut: new Date(),
      status: "clocked_out"
    });

    res.json({ attendance: updatedAttendance });
  });

  app.get("/api/attendance/status", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const today = new Date().toISOString().split('T')[0];
    const attendance = await storage.getAttendance(req.session.userId, today);
    
    res.json({ 
      attendance: attendance || null,
      status: attendance?.status || "clocked_out"
    });
  });

  // Task routes
  app.get("/api/tasks/my-tasks", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const tasks = await storage.getUserTasks(req.session.userId);
    res.json({ tasks });
  });

  app.get("/api/tasks/all", async (req, res) => {
    if (!req.session.userId || req.session.userRole !== "manager") {
      return res.status(403).json({ message: "Access denied" });
    }

    const tasks = await storage.getTasksWithAssigneeDetails();
    res.json({ tasks });
  });

  app.post("/api/tasks", async (req, res) => {
    if (!req.session.userId || req.session.userRole !== "manager") {
      return res.status(403).json({ message: "Access denied" });
    }

    try {
      const taskData = insertTaskSchema.parse({
        ...req.body,
        assignedBy: req.session.userId
      });

      const task = await storage.createTask(taskData);
      res.json({ task });
    } catch (error) {
      res.status(400).json({ message: "Invalid task data" });
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const task = await storage.getTask(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Check authorization
    const isOwner = task.assigneeId === req.session.userId;
    const isManager = req.session.userRole === "manager";
    
    if (!isOwner && !isManager) {
      return res.status(403).json({ message: "Access denied" });
    }

    const updatedTask = await storage.updateTask(req.params.id, req.body);
    res.json({ task: updatedTask });
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    if (!req.session.userId || req.session.userRole !== "manager") {
      return res.status(403).json({ message: "Access denied" });
    }

    const deleted = await storage.deleteTask(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json({ message: "Task deleted successfully" });
  });

  // Break routes
  app.post("/api/breaks/start", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    // Check if user already has an active break
    const activeBreak = await storage.getActiveBreak(req.session.userId);
    if (activeBreak) {
      return res.status(400).json({ message: "You already have an active break" });
    }

    try {
      const breakData = insertBreakSchema.parse({
        userId: req.session.userId,
        type: req.body.type,
        startTime: new Date(),
        date: new Date().toISOString().split('T')[0],
        justification: req.body.justification || null
      });

      const newBreak = await storage.createBreak(breakData);
      res.json({ break: newBreak });
    } catch (error) {
      res.status(400).json({ message: "Invalid break data" });
    }
  });

  app.post("/api/breaks/end", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const activeBreak = await storage.getActiveBreak(req.session.userId);
    if (!activeBreak) {
      return res.status(404).json({ message: "No active break found" });
    }

    const endTime = new Date();
    const duration = Math.floor((endTime.getTime() - activeBreak.startTime.getTime()) / (1000 * 60)); // in minutes

    const updatedBreak = await storage.updateBreak(activeBreak.id, {
      endTime,
      duration
    });

    res.json({ break: updatedBreak });
  });

  app.get("/api/breaks/active", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const activeBreak = await storage.getActiveBreak(req.session.userId);
    res.json({ break: activeBreak || null });
  });

  app.get("/api/breaks/history", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const today = new Date().toISOString().split('T')[0];
    const breaks = await storage.getUserBreaks(req.session.userId, today);
    res.json({ breaks });
  });

  // Payroll routes
  app.get("/api/payroll/current", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const currentPeriod = new Date().toISOString().slice(0, 7); // YYYY-MM format
    const payroll = await storage.getUserPayroll(req.session.userId, currentPeriod);
    
    res.json({ payroll: payroll || null });
  });

  // Employee management routes (Manager only)
  app.get("/api/employees", async (req, res) => {
    if (!req.session.userId || req.session.userRole !== "manager") {
      return res.status(403).json({ message: "Access denied" });
    }

    const employees = await storage.getUsersByRole("employee");
    res.json({ employees });
  });

  app.delete("/api/employees/:id", async (req, res) => {
    if (!req.session.userId || req.session.userRole !== "manager") {
      return res.status(403).json({ message: "Access denied" });
    }

    const deleted = await storage.deleteUser(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.json({ message: "Employee deleted successfully" });
  });

  // Department management routes
  app.get("/api/departments", async (req, res) => {
    if (!req.session.userId || req.session.userRole !== "manager") {
      return res.status(403).json({ message: "Access denied" });
    }

    const departments = await storage.getAllDepartments();
    res.json({ departments });
  });

  app.post("/api/departments", async (req, res) => {
    if (!req.session.userId || req.session.userRole !== "manager") {
      return res.status(403).json({ message: "Access denied" });
    }

    try {
      const departmentData = insertDepartmentSchema.parse(req.body);
      const department = await storage.createDepartment(departmentData);
      res.json({ department });
    } catch (error) {
      res.status(400).json({ message: "Invalid department data" });
    }
  });

  app.delete("/api/departments/:id", async (req, res) => {
    if (!req.session.userId || req.session.userRole !== "manager") {
      return res.status(403).json({ message: "Access denied" });
    }

    const deleted = await storage.deleteDepartment(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Department not found" });
    }

    res.json({ message: "Department deleted successfully" });
  });

  // Role management routes
  app.get("/api/roles", async (req, res) => {
    if (!req.session.userId || req.session.userRole !== "manager") {
      return res.status(403).json({ message: "Access denied" });
    }

    const roles = await storage.getAllRoles();
    res.json({ roles });
  });

  app.post("/api/roles", async (req, res) => {
    if (!req.session.userId || req.session.userRole !== "manager") {
      return res.status(403).json({ message: "Access denied" });
    }

    try {
      const roleData = insertRoleSchema.parse(req.body);
      const role = await storage.createRole(roleData);
      res.json({ role });
    } catch (error) {
      res.status(400).json({ message: "Invalid role data" });
    }
  });

  app.delete("/api/roles/:id", async (req, res) => {
    if (!req.session.userId || req.session.userRole !== "manager") {
      return res.status(403).json({ message: "Access denied" });
    }

    const deleted = await storage.deleteRole(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Role not found" });
    }

    res.json({ message: "Role deleted successfully" });
  });

  // Geofence management routes
  app.get("/api/geofences", async (req, res) => {
    if (!req.session.userId || req.session.userRole !== "manager") {
      return res.status(403).json({ message: "Access denied" });
    }

    const geofences = await storage.getAllGeofences();
    res.json({ geofences });
  });

  app.post("/api/geofences", async (req, res) => {
    if (!req.session.userId || req.session.userRole !== "manager") {
      return res.status(403).json({ message: "Access denied" });
    }

    try {
      const geofenceData = insertGeofenceSchema.parse(req.body);
      const geofence = await storage.createGeofence(geofenceData);
      res.json({ geofence });
    } catch (error) {
      res.status(400).json({ message: "Invalid geofence data" });
    }
  });

  app.delete("/api/geofences/:id", async (req, res) => {
    if (!req.session.userId || req.session.userRole !== "manager") {
      return res.status(403).json({ message: "Access denied" });
    }

    const deleted = await storage.deleteGeofence(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Geofence not found" });
    }

    res.json({ message: "Geofence deleted successfully" });
  });

  // Reports routes
  app.get("/api/reports/payroll", async (req, res) => {
    if (!req.session.userId || req.session.userRole !== "manager") {
      return res.status(403).json({ message: "Access denied" });
    }

    // This would generate a CSV report in a real application
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="payroll-report.csv"');
    
    const csvContent = `Employee Name,Department,Base Salary,Bonuses,Deductions,Total
Adebayo Ogundimu,Engineering,₦400000,₦75000,₦25000,₦450000
Chinedu Okechukwu,Engineering,₦350000,₦50000,₦15000,₦385000
Fatima Aliyu,Product,₦420000,₦60000,₦20000,₦460000`;
    
    res.send(csvContent);
  });

  app.get("/api/reports/attendance", async (req, res) => {
    if (!req.session.userId || req.session.userRole !== "manager") {
      return res.status(403).json({ message: "Access denied" });
    }

    // This would generate a PDF report in a real application
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="attendance-report.pdf"');
    
    // Simplified PDF content (in real app, use a PDF library)
    const pdfContent = "Attendance Report - This would be a proper PDF in production";
    res.send(pdfContent);
  });

  // Dashboard metrics for managers
  app.get("/api/dashboard/metrics", async (req, res) => {
    if (!req.session.userId || req.session.userRole !== "manager") {
      return res.status(403).json({ message: "Access denied" });
    }

    const employees = await storage.getUsersByRole("employee");
    const allTasks = await storage.getAllTasks();
    
    const metrics = {
      totalEmployees: employees.length,
      overtimeHours: 126, // Mock data - would calculate from attendance records
      breakViolations: 3, // Mock data - would calculate from break records
      bonusesAwarded: "₦1,200,000" // Mock data - would calculate from payroll
    };

    res.json({ metrics });
  });

  const httpServer = createServer(app);
  return httpServer;
}
