
export interface Apartment {
  id: string;
  name: string;
  address: string;
  totalUnits: number;
  monthlyRent: number;
  rentDueDay: number; // Day of the month (1-31)
  createdAt: number;
}

export interface Tenant {
  id: string;
  apartmentId: string;
  name: string;
  unitNumber: string;
  email: string;
  phone: string;
  checkInDate: string;
  checkOutDate?: string;
  advancePayment: number; // Initial advance/holding amount
  securityDeposit: number; // Refundable deposit
  status: 'active' | 'evicted' | 'moved_out';
}

export interface Payment {
  id: string;
  tenantId: string;
  amount: number;
  date: string;
  type: 'rent' | 'security' | 'utility' | 'maintenance' | 'advance';
  note?: string;
}

export interface Expense {
  id: string;
  apartmentId: string;
  amount: number;
  date: string;
  category: 'maintenance' | 'tax' | 'utility' | 'insurance' | 'staff' | 'other';
  description: string;
}

export interface AppState {
  apartments: Apartment[];
  tenants: Tenant[];
  payments: Payment[];
  expenses: Expense[];
}
