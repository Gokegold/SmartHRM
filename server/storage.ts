import { 
  type User, 
  type InsertUser, 
  type Attendance, 
  type InsertAttendance,
  type Task,
  type InsertTask,
  type Break,
  type InsertBreak,
  type Payroll,
  type InsertPayroll,
  type Department,
  type InsertDepartment,
  type Role,
  type InsertRole,
  type Geofence,
  type InsertGeofence
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  getAllUsers(): Promise<User[]>;
  getUsersByRole(role: string): Promise<User[]>;

  // Attendance
  getAttendance(userId: string, date: string): Promise<Attendance | undefined>;
  createAttendance(attendance: InsertAttendance): Promise<Attendance>;
  updateAttendance(id: string, attendance: Partial<InsertAttendance>): Promise<Attendance | undefined>;
  getUserAttendanceHistory(userId: string): Promise<Attendance[]>;

  // Tasks
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, task: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;
  getUserTasks(userId: string): Promise<Task[]>;
  getAllTasks(): Promise<Task[]>;
  getTasksWithAssigneeDetails(): Promise<(Task & { assignee: User; assignedByUser: User })[]>;

  // Breaks
  createBreak(breakData: InsertBreak): Promise<Break>;
  updateBreak(id: string, breakData: Partial<InsertBreak>): Promise<Break | undefined>;
  getUserBreaks(userId: string, date: string): Promise<Break[]>;
  getActiveBreak(userId: string): Promise<Break | undefined>;

  // Payroll
  getUserPayroll(userId: string, period: string): Promise<Payroll | undefined>;
  createPayroll(payroll: InsertPayroll): Promise<Payroll>;
  updatePayroll(id: string, payroll: Partial<InsertPayroll>): Promise<Payroll | undefined>;

  // Departments
  getAllDepartments(): Promise<Department[]>;
  createDepartment(department: InsertDepartment): Promise<Department>;
  deleteDepartment(id: string): Promise<boolean>;

  // Roles
  getAllRoles(): Promise<Role[]>;
  createRole(role: InsertRole): Promise<Role>;
  deleteRole(id: string): Promise<boolean>;

  // Geofences
  getAllGeofences(): Promise<Geofence[]>;
  createGeofence(geofence: InsertGeofence): Promise<Geofence>;
  deleteGeofence(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private attendance: Map<string, Attendance> = new Map();
  private tasks: Map<string, Task> = new Map();
  private breaks: Map<string, Break> = new Map();
  private payroll: Map<string, Payroll> = new Map();
  private departments: Map<string, Department> = new Map();
  private roles: Map<string, Role> = new Map();
  private geofences: Map<string, Geofence> = new Map();

  constructor() {
    this.initializeData();
  }

  private initializeData() {
    // Initialize departments
    const engineeringDept: Department = { id: randomUUID(), name: "Engineering" };
    const productDept: Department = { id: randomUUID(), name: "Product" };
    const hrDept: Department = { id: randomUUID(), name: "Human Resources" };
    
    this.departments.set(engineeringDept.id, engineeringDept);
    this.departments.set(productDept.id, productDept);
    this.departments.set(hrDept.id, hrDept);

    // Initialize roles
    const softwareEngineerRole: Role = { id: randomUUID(), name: "Software Engineer", departmentId: engineeringDept.id };
    const frontendDevRole: Role = { id: randomUUID(), name: "Frontend Developer", departmentId: engineeringDept.id };
    const productManagerRole: Role = { id: randomUUID(), name: "Product Manager", departmentId: productDept.id };
    const hrSpecialistRole: Role = { id: randomUUID(), name: "HR Specialist", departmentId: hrDept.id };

    this.roles.set(softwareEngineerRole.id, softwareEngineerRole);
    this.roles.set(frontendDevRole.id, frontendDevRole);
    this.roles.set(productManagerRole.id, productManagerRole);
    this.roles.set(hrSpecialistRole.id, hrSpecialistRole);

    // Initialize sample users
    const employee1: User = {
      id: randomUUID(),
      username: "adebayo.ogundimu",
      password: "password123",
      email: "adebayo.ogundimu@company.com",
      fullName: "Adebayo Ogundimu",
      role: "employee",
      department: "Engineering",
      position: "Software Engineer",
      avatar: null,
      isActive: true,
      createdAt: new Date()
    };

    const employee2: User = {
      id: randomUUID(),
      username: "chinedu.okechukwu",
      password: "password123",
      email: "chinedu.okechukwu@company.com",
      fullName: "Chinedu Okechukwu",
      role: "employee",
      department: "Engineering",
      position: "Frontend Developer",
      avatar: null,
      isActive: true,
      createdAt: new Date()
    };

    const employee3: User = {
      id: randomUUID(),
      username: "fatima.aliyu",
      password: "password123",
      email: "fatima.aliyu@company.com",
      fullName: "Fatima Aliyu",
      role: "employee",
      department: "Product",
      position: "Product Manager",
      avatar: null,
      isActive: false, // on leave
      createdAt: new Date()
    };

    const manager1: User = {
      id: randomUUID(),
      username: "kemi.adebayo",
      password: "password123",
      email: "kemi.adebayo@company.com",
      fullName: "Kemi Adebayo",
      role: "manager",
      department: "Engineering",
      position: "Engineering Manager",
      avatar: null,
      isActive: true,
      createdAt: new Date()
    };

    this.users.set(employee1.id, employee1);
    this.users.set(employee2.id, employee2);
    this.users.set(employee3.id, employee3);
    this.users.set(manager1.id, manager1);

    // Initialize sample tasks
    const task1: Task = {
      id: randomUUID(),
      title: "Implement User Authentication",
      description: "Set up JWT authentication system",
      assigneeId: employee1.id,
      assignedBy: manager1.id,
      status: "in_progress",
      progress: 65,
      deadline: "2023-12-15",
      createdAt: new Date()
    };

    const task2: Task = {
      id: randomUUID(),
      title: "Code Review - Payment Module",
      description: "Review and approve payment integration code",
      assigneeId: employee1.id,
      assignedBy: manager1.id,
      status: "todo",
      progress: 0,
      deadline: "2023-12-13",
      createdAt: new Date()
    };

    const task3: Task = {
      id: randomUUID(),
      title: "Database Optimization",
      description: "Improve query performance",
      assigneeId: employee2.id,
      assignedBy: manager1.id,
      status: "done",
      progress: 100,
      deadline: "2023-12-10",
      createdAt: new Date()
    };

    this.tasks.set(task1.id, task1);
    this.tasks.set(task2.id, task2);
    this.tasks.set(task3.id, task3);

    // Initialize sample payroll
    const currentPeriod = new Date().toISOString().slice(0, 7); // YYYY-MM format
    
    const payroll1: Payroll = {
      id: randomUUID(),
      userId: employee1.id,
      baseSalary: "400000",
      bonuses: "75000",
      deductions: "25000",
      period: currentPeriod,
      estimatedAmount: "450000"
    };

    this.payroll.set(payroll1.id, payroll1);

    // Initialize geofences
    const mainOfficeGeofence: Geofence = {
      id: randomUUID(),
      name: "Main Office",
      latitude: "6.5244",
      longitude: "3.3792",
      radius: 100
    };

    this.geofences.set(mainOfficeGeofence.id, mainOfficeGeofence);
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      avatar: insertUser.avatar || null,
      isActive: insertUser.isActive !== undefined ? insertUser.isActive : true,
      createdAt: new Date() 
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updateData: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updateData };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.users.delete(id);
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.role === role);
  }

  // Attendance methods
  async getAttendance(userId: string, date: string): Promise<Attendance | undefined> {
    return Array.from(this.attendance.values()).find(
      att => att.userId === userId && att.date === date
    );
  }

  async createAttendance(insertAttendance: InsertAttendance): Promise<Attendance> {
    const id = randomUUID();
    const attendance: Attendance = { 
      ...insertAttendance, 
      id,
      status: insertAttendance.status || "clocked_out",
      clockIn: insertAttendance.clockIn || null,
      clockOut: insertAttendance.clockOut || null
    };
    this.attendance.set(id, attendance);
    return attendance;
  }

  async updateAttendance(id: string, updateData: Partial<InsertAttendance>): Promise<Attendance | undefined> {
    const attendance = this.attendance.get(id);
    if (!attendance) return undefined;
    
    const updatedAttendance = { ...attendance, ...updateData };
    this.attendance.set(id, updatedAttendance);
    return updatedAttendance;
  }

  async getUserAttendanceHistory(userId: string): Promise<Attendance[]> {
    return Array.from(this.attendance.values()).filter(att => att.userId === userId);
  }

  // Task methods
  async getTask(id: string): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const id = randomUUID();
    const task: Task = { 
      ...insertTask, 
      id, 
      progress: insertTask.progress || 0,
      status: insertTask.status || "todo",
      description: insertTask.description || null,
      createdAt: new Date() 
    };
    this.tasks.set(id, task);
    return task;
  }

  async updateTask(id: string, updateData: Partial<InsertTask>): Promise<Task | undefined> {
    const task = this.tasks.get(id);
    if (!task) return undefined;
    
    const updatedTask = { ...task, ...updateData };
    
    // Auto-complete task if progress reaches 100%
    if (updatedTask.progress === 100 && updatedTask.status !== "done") {
      updatedTask.status = "done";
    }
    
    this.tasks.set(id, updatedTask);
    return updatedTask;
  }

  async deleteTask(id: string): Promise<boolean> {
    return this.tasks.delete(id);
  }

  async getUserTasks(userId: string): Promise<Task[]> {
    return Array.from(this.tasks.values()).filter(task => task.assigneeId === userId);
  }

  async getAllTasks(): Promise<Task[]> {
    return Array.from(this.tasks.values());
  }

  async getTasksWithAssigneeDetails(): Promise<(Task & { assignee: User; assignedByUser: User })[]> {
    const tasks = Array.from(this.tasks.values());
    return tasks.map(task => {
      const assignee = this.users.get(task.assigneeId);
      const assignedByUser = this.users.get(task.assignedBy);
      return {
        ...task,
        assignee: assignee!,
        assignedByUser: assignedByUser!
      };
    });
  }

  // Break methods
  async createBreak(insertBreak: InsertBreak): Promise<Break> {
    const id = randomUUID();
    const breakData: Break = { 
      ...insertBreak, 
      id,
      duration: insertBreak.duration || null,
      justification: insertBreak.justification || null,
      endTime: insertBreak.endTime || null
    };
    this.breaks.set(id, breakData);
    return breakData;
  }

  async updateBreak(id: string, updateData: Partial<InsertBreak>): Promise<Break | undefined> {
    const breakData = this.breaks.get(id);
    if (!breakData) return undefined;
    
    const updatedBreak = { ...breakData, ...updateData };
    this.breaks.set(id, updatedBreak);
    return updatedBreak;
  }

  async getUserBreaks(userId: string, date: string): Promise<Break[]> {
    return Array.from(this.breaks.values()).filter(
      br => br.userId === userId && br.date === date
    );
  }

  async getActiveBreak(userId: string): Promise<Break | undefined> {
    return Array.from(this.breaks.values()).find(
      br => br.userId === userId && !br.endTime
    );
  }

  // Payroll methods
  async getUserPayroll(userId: string, period: string): Promise<Payroll | undefined> {
    return Array.from(this.payroll.values()).find(
      pay => pay.userId === userId && pay.period === period
    );
  }

  async createPayroll(insertPayroll: InsertPayroll): Promise<Payroll> {
    const id = randomUUID();
    const payroll: Payroll = { 
      ...insertPayroll, 
      id,
      bonuses: insertPayroll.bonuses || "0",
      deductions: insertPayroll.deductions || "0"
    };
    this.payroll.set(id, payroll);
    return payroll;
  }

  async updatePayroll(id: string, updateData: Partial<InsertPayroll>): Promise<Payroll | undefined> {
    const payroll = this.payroll.get(id);
    if (!payroll) return undefined;
    
    const updatedPayroll = { ...payroll, ...updateData };
    this.payroll.set(id, updatedPayroll);
    return updatedPayroll;
  }

  // Department methods
  async getAllDepartments(): Promise<Department[]> {
    return Array.from(this.departments.values());
  }

  async createDepartment(insertDepartment: InsertDepartment): Promise<Department> {
    const id = randomUUID();
    const department: Department = { ...insertDepartment, id };
    this.departments.set(id, department);
    return department;
  }

  async deleteDepartment(id: string): Promise<boolean> {
    return this.departments.delete(id);
  }

  // Role methods
  async getAllRoles(): Promise<Role[]> {
    return Array.from(this.roles.values());
  }

  async createRole(insertRole: InsertRole): Promise<Role> {
    const id = randomUUID();
    const role: Role = { 
      ...insertRole, 
      id,
      departmentId: insertRole.departmentId || null
    };
    this.roles.set(id, role);
    return role;
  }

  async deleteRole(id: string): Promise<boolean> {
    return this.roles.delete(id);
  }

  // Geofence methods
  async getAllGeofences(): Promise<Geofence[]> {
    return Array.from(this.geofences.values());
  }

  async createGeofence(insertGeofence: InsertGeofence): Promise<Geofence> {
    const id = randomUUID();
    const geofence: Geofence = { ...insertGeofence, id };
    this.geofences.set(id, geofence);
    return geofence;
  }

  async deleteGeofence(id: string): Promise<boolean> {
    return this.geofences.delete(id);
  }
}

export const storage = new MemStorage();
