export type OrderStatus = 'new' | 'accepted' | 'rejected' | 'completed';

export interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  'Customer Name': string;
  'Phone Number': string;
  'Table Name': string;
  'Order Items': string; // This will be a JSON string from Airtable
  'Total Amount': number;
  Status: OrderStatus;
  'Chat ID': string;
  'Customer Notes'?: string;
  'Kitchen Notes'?: string;
  
  // Internal fields (not from Airtable)
  items?: OrderItem[]; // Parsed Order Items
  preparationTime?: number; // in minutes
  estimatedReadyTime?: string; // ISO timestamp
  rejectionReason?: string;
  actualCompletionTime?: string; // ISO timestamp
  timerStartedAt?: string; // ISO timestamp
}

export interface TimerMilestone {
  event: 'timer_set' | 'timer_halfway' | 'timer_expired';
  remainingMinutes: number;
  totalPreparationMinutes: number;
}

export interface WebhookPayload {
  'Customer Name': string;
  'Chat ID': string;
  orderId: string;
  'Table Name': string;
  Status: OrderStatus;
  'Order Items': string;
  'Total Amount': number;
  Timer?: number;
  Message: string;
  'Kitchen Notes'?: string;
  preparationTime?: number;
  estimatedReadyTime?: string;
  rejectionReason?: string;
  actualCompletionTime?: string;
  timerEvent?: string;
  remainingMinutes?: number;
  totalPreparationMinutes?: number;
  timestamp: string;
}
