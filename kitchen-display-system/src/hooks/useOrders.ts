import { useState, useEffect, useCallback } from 'react';
import { Order, OrderStatus } from '../types';
import { airtableService } from '../services/airtable';
import { enrichOrder, isOrderExpired } from '../utils/helpers';
import { toast } from 'sonner';

const REFRESH_INTERVAL = parseInt(import.meta.env.VITE_REFRESH_INTERVAL || '5000');
const RETENTION_HOURS = parseInt(import.meta.env.VITE_COMPLETED_RETENTION_HOURS || '24');

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      const fetchedOrders = await airtableService.fetchOrders();
      const enrichedOrders = fetchedOrders.map(enrichOrder);
      
      // Filter out expired completed orders
      const filteredOrders = enrichedOrders.filter((order) => {
        if (order.Status === 'completed' && order.actualCompletionTime) {
          return !isOrderExpired(order.actualCompletionTime, RETENTION_HOURS);
        }
        return true;
      });
      
      setOrders(filteredOrders);
      setError(null);
    } catch (err: any) {
      const errorMsg = err?.message || 'Failed to fetch orders';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateOrderLocally = useCallback((orderId: string, updates: Partial<Order>) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, ...updates } : order
      )
    );
  }, []);

  const moveOrder = useCallback((orderId: string, newStatus: OrderStatus, updates?: Partial<Order>) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? { ...order, Status: newStatus, ...updates }
          : order
      )
    );
  }, []);

  // Auto-refresh orders
  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  return {
    orders,
    loading,
    error,
    fetchOrders,
    updateOrderLocally,
    moveOrder,
  };
};
