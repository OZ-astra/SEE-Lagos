import { Order, OrderItem } from '../types';

export const parseOrderItems = (orderItemsString: string): OrderItem[] => {
  try {
    // Try to parse as JSON first
    const parsed = JSON.parse(orderItemsString);
    
    // If it's already an array, return it
    if (Array.isArray(parsed)) {
      return parsed;
    }
    
    // If it's an object, convert it to array
    if (typeof parsed === 'object') {
      return Object.entries(parsed).map(([name, details]: [string, any]) => ({
        name,
        quantity: details.quantity || 1,
        price: details.price || 0,
      }));
    }
  } catch (error) {
    console.error('Error parsing order items:', error);
  }
  
  // Return empty array if parsing fails
  return [];
};

export const formatCurrency = (amount: number): string => {
  return `₦${amount.toLocaleString()}`;
};

export const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export const getTimerColor = (remainingPercentage: number): string => {
  if (remainingPercentage > 50) return 'text-green-500';
  if (remainingPercentage > 20) return 'text-yellow-500';
  return 'text-red-500';
};

export const calculateEstimatedReadyTime = (minutes: number): string => {
  const now = new Date();
  now.setMinutes(now.getMinutes() + minutes);
  return now.toISOString();
};

export const isOrderExpired = (completedTime: string, hoursToRetain: number): boolean => {
  const completed = new Date(completedTime);
  const expiryTime = new Date(completed.getTime() + hoursToRetain * 60 * 60 * 1000);
  return new Date() > expiryTime;
};

export const enrichOrder = (order: Order): Order => {
  return {
    ...order,
    items: parseOrderItems(order['Order Items']),
  };
};
