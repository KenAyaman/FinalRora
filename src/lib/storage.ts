// Local storage management for AuroraMed

export interface User {
  id: string;
  username: string;
  password: string;
  fullName: string;
}

export interface Patient {
  id: string;
  // Personal Information
  fullName: string;
  dateOfBirth: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  phone: string;
  email: string;
  address: string;
  occupation: string;
  philhealthId?: string;
  
  // Health Metrics
  height: number; // cm
  weight: number; // kg
  bmi: number;
  bloodPressureSystolic: number;
  bloodPressureDiastolic: number;
  bloodType: string;
  
  // Vaccination Status
  vaccinationStatus: 'Vaccinated' | 'Not Vaccinated' | 'Partially Vaccinated';
  lastVaccinationDate: string;
  vaccineType: string;
  boosterStatus: string;
  
  // Non-Communicable Diseases
  hypertension: boolean;
  diabetes: boolean;
  diabetesType: string;
  asthma: boolean;
  heartDisease: boolean;
  cancer: boolean;
  cancerType: string;
  otherConditions: string;
  
  // Lifestyle & Risk Factors
  smokingStatus: 'Current' | 'Former' | 'Never';
  alcoholConsumption: string;
  physicalActivity: 'Sedentary' | 'Moderate' | 'Active';
  familyHistory: string;
  allergies: string;
  
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  targetType: 'patient' | 'user' | 'system';
  targetId: string;
  targetName: string;
  userId: string;
  username: string;
  timestamp: string;
  details?: string;
}

export interface AppSettings {
  autoLogoutMinutes: number;
  enableAuditLogs: boolean;
}

const STORAGE_KEYS = {
  USERS: 'auroramed_users',
  PATIENTS: 'auroramed_patients',
  CURRENT_USER: 'auroramed_current_user',
  THEME: 'auroramed_theme',
  AUDIT_LOGS: 'auroramed_audit_logs',
  SETTINGS: 'auroramed_settings',
};

// Initialize default user
const initializeDefaultUsers = () => {
  const users = getUsers();
  if (users.length === 0) {
    const defaultUser: User = {
      id: '1',
      username: 'user',
      password: 'user123',
      fullName: 'User',
    };
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([defaultUser]));
  }
};

// User management
export const getUsers = (): User[] => {
  const users = localStorage.getItem(STORAGE_KEYS.USERS);
  return users ? JSON.parse(users) : [];
};

export const addUser = (user: Omit<User, 'id'>): User => {
  const users = getUsers();
  const newUser: User = {
    ...user,
    id: Date.now().toString(),
  };
  users.push(newUser);
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  return newUser;
};

export const updateUser = (id: string, userData: Partial<User>): void => {
  const users = getUsers();
  const index = users.findIndex(u => u.id === id);
  if (index !== -1) {
    users[index] = { ...users[index], ...userData };
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }
};

export const deleteUser = (id: string): void => {
  const users = getUsers();
  const filtered = users.filter(u => u.id !== id);
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(filtered));
};

export const login = (username: string, password: string): User | null => {
  const users = getUsers();
  const user = users.find(u => u.username === username && u.password === password);
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    return user;
  }
  return null;
};

export const logout = (): void => {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
};

export const getCurrentUser = (): User | null => {
  const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return user ? JSON.parse(user) : null;
};

// Patient management
export const getPatients = (): Patient[] => {
  const patients = localStorage.getItem(STORAGE_KEYS.PATIENTS);
  return patients ? JSON.parse(patients) : [];
};

export const addPatient = (patient: Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>): Patient => {
  const patients = getPatients();
  const newPatient: Patient = {
    ...patient,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  patients.push(newPatient);
  localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(patients));
  return newPatient;
};

export const updatePatient = (id: string, patientData: Partial<Patient>): void => {
  const patients = getPatients();
  const index = patients.findIndex(p => p.id === id);
  if (index !== -1) {
    patients[index] = { 
      ...patients[index], 
      ...patientData, 
      updatedAt: new Date().toISOString() 
    };
    localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(patients));
  }
};

export const deletePatient = (id: string): void => {
  const patients = getPatients();
  const filtered = patients.filter(p => p.id !== id);
  localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(filtered));
};

export const calculateBMI = (height: number, weight: number): number => {
  const heightInMeters = height / 100;
  return Number((weight / (heightInMeters * heightInMeters)).toFixed(1));
};

export const calculateAge = (dateOfBirth: string): number => {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

// Theme management
export const getTheme = (): 'light' | 'dark' => {
  return (localStorage.getItem(STORAGE_KEYS.THEME) as 'light' | 'dark') || 'light';
};

export const setTheme = (theme: 'light' | 'dark'): void => {
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
  document.documentElement.classList.toggle('dark', theme === 'dark');
};

// Audit Log Functions
export const getAuditLogs = (): AuditLog[] => {
  const logs = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
  return logs ? JSON.parse(logs) : [];
};

export const addAuditLog = (log: Omit<AuditLog, 'id' | 'timestamp'>): void => {
  const logs = getAuditLogs();
  const newLog: AuditLog = {
    ...log,
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
  };
  logs.unshift(newLog); // Add to beginning for chronological order
  localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(logs));
};

export const clearAuditLogs = (): void => {
  localStorage.removeItem(STORAGE_KEYS.AUDIT_LOGS);
};

// Settings Functions
export const getSettings = (): AppSettings => {
  const settings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  return settings ? JSON.parse(settings) : {
    autoLogoutMinutes: 10,
    enableAuditLogs: true,
  };
};

export const updateSettings = (settings: Partial<AppSettings>): void => {
  const currentSettings = getSettings();
  const updatedSettings = { ...currentSettings, ...settings };
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updatedSettings));
};

// Initialize on load
initializeDefaultUsers();

// Apply saved theme
const savedTheme = getTheme();
document.documentElement.classList.toggle('dark', savedTheme === 'dark');
