
export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  balance: number;
  points: number;
  referralCode: string;
  joinedDate: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  details: string; // Specific instructions for the user
  reward: number;
  category: 'Survey' | 'Game' | 'App' | 'Video' | 'Social' | 'Web';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  estimatedTime: string;
  icon: string;
  link?: string;
  requiresProof?: boolean;
}

export interface TaskSubmission {
  id: string; // The "Work ID" for the user to track
  taskId: string;
  taskTitle: string;
  userId: string;
  userName: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  proofUrl?: string;
  timestamp: string;
  reward: number;
}

export interface Transaction {
  id: string;
  type: 'Credit' | 'Debit';
  amount: number;
  description: string;
  date: string;
  status: 'Completed' | 'Pending' | 'Failed';
  method?: string;
}

export interface NavItem {
  label: string;
  icon: string;
  path: string;
}
