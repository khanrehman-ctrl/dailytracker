export enum ExpenseCategory {
  Food = 'Food',
  Groceries = 'Groceries',
  Transport = 'Transport',
  Petrol = 'Petrol',
  Bills = 'Bills',
  Subscriptions = 'Subscriptions',
  Entertainment = 'Entertainment',
  Party = 'Party',
  Social = 'Social',
  Health = 'Health',
  Shopping = 'Shopping',
  TobaccoVices = 'Tobacco & Vices',
  Miscellaneous = 'Miscellaneous',
  Gifts = 'Gifts & Donations',
  Education = 'Education',
  Investment = 'Investment',
  Other = 'Other',
}

export interface Expense {
  id: string;
  date: string;
  merchant: string;
  amount: number;
  category: ExpenseCategory;
  reason: string;
}

export interface Meal {
  name: string;
  time: string;
}

export interface CustomActivity {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
}

export interface TimeLog {
  id: string;
  date: string;
  wakeTime: string;
  sleepTime: string;
  didWorkout: boolean;
  workoutDuration: number; // in minutes
  tookMedicine: boolean;
  meals: Meal[];
  workHours: number;
  customActivities: CustomActivity[];

  // Commute & Expenses
  leaveHomeTime?: string;
  reachOfficeTime?: string;
  travelCost?: number;
  travelDestination?: string;
  cigaretteCost?: number;
  foodCost?: number;

  // New Hybrid Work Fields
  workLocation?: 'home' | 'office';
  startWorkTime?: string; // For WFH
  leaveOfficeTime?: string; // For Office
  reachHomeTime?: string; // For Office
}

export type MerchantReasonMap = {
  [merchant: string]: string[];
};
