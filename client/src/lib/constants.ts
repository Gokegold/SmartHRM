export const NIGERIAN_NAMES = [
  "Adebayo Ogundimu",
  "Chinedu Okechukwu", 
  "Fatima Aliyu",
  "Kemi Adebayo",
  "Emeka Okafor",
  "Aisha Bello",
  "Tunde Adeyemi",
  "Ngozi Okoli"
];

export const DEPARTMENTS = [
  "Engineering",
  "Product",
  "Human Resources",
  "Sales",
  "Marketing",
  "Finance"
];

export const ROLES = [
  "Software Engineer",
  "Frontend Developer",
  "Backend Developer",
  "Product Manager",
  "UI/UX Designer",
  "HR Specialist",
  "Sales Representative",
  "Marketing Specialist"
];

export const BREAK_TYPES = {
  restroom: "Restroom",
  lunch: "Lunch", 
  emergency: "Emergency"
} as const;

export const TASK_STATUSES = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done"
} as const;

export const formatCurrency = (amount: string | number) => {
  const numAmount = typeof amount === "string" ? parseFloat(amount) : amount;
  return `₦${numAmount.toLocaleString()}`;
};

export const formatTime = (date: Date) => {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
};

export const formatDate = (date: Date) => {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatDuration = (minutes: number) => {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
};
