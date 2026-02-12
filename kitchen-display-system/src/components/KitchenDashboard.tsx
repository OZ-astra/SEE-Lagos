import React, { useState } from 'react';
import { useOrders } from '../hooks/useOrders';
import { airtableService } from '../services/airtable';
import { webhookService } from '../services/webhook';
import { calculateEstimatedReadyTime } from '../utils/helpers';
import OrderCard from './OrderCard';
import RejectionModal from './RejectionModal';
import CompletedOrders from './CompletedOrders';
import { toast } from 'sonner';
import { RefreshCw, Wifi, WifiOff, Volume2, Filter, Maximize2 } from 'lucide-react';

const KitchenDashboard: React.FC = () => {
  const { orders, loading, fetchOrders, moveOrder, updateOrderLocally } = useOrders();
  const [rejectionModal, setRejectionModal] = useState<{
    isOpen: boolean;
    orderId: string;
    orderNumber: string;
  }>({ isOpen: false, orderId: '', orderNumber: '' });
  const [isRefreshing, setIsRefreshing] = useState(false);

  const newOrders = orders.filter((o) => o.Status === 'new');
  const acceptedOrders = orders.filter((o) => o.Status === 'accepted');
  const rejectedOrders = orders.filter((o) => o.Status === 'rejected');
  const completedOrders = orders.filter((o) => o.Status === 'completed');

  const handleAccept = async (orderId: string, prepTime: number) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    const timerStartedAt = new Date().toISOString();
    const estimatedReadyTime = calculateEstimatedReadyTime(prepTime);

    try {
      // Update locally first for immediate UI feedback
      moveOrder(orderId, 'accepted', {
        preparationTime: prepTime,
        estimatedReadyTime,
        timerStartedAt,
      });

      // Update Airtable
      await airtableService.updateOrderStatus(orderId, 'accepted', {
        'Preparation Time': prepTime,
      });

      // Send webhook
      await webhookService.sendUpdate({
        'Customer Name': order['Customer Name'],
        'Chat ID': order['Chat ID'],
        orderId: order.id,
        'Table Name': order['Table Name'],
        Status: 'accepted',
        'Order Items': order['Order Items'],
        'Total Amount': order['Total Amount'],
        Timer: prepTime,
        Message: `Order accepted with ${prepTime} minutes preparation time`,
        'Kitchen Notes': order['Kitchen Notes'],
        preparationTime: prepTime,
        estimatedReadyTime,
        timestamp: new Date().toISOString(),
      });

      toast.success(`Order accepted! Timer set for ${prepTime} minutes.`);
    } catch (error: any) {
      toast.error(`Failed to accept order: ${error.message}`);
      // Revert on error
      moveOrder(orderId, 'new');
    }
  };

  const handleReject = (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    setRejectionModal({
      isOpen: true,
      orderId,
      orderNumber: order.id.slice(-3),
    });
  };

  const confirmRejection = async (reason: string) => {
    const orderId = rejectionModal.orderId;
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    try {
      // Update locally first
      moveOrder(orderId, 'rejected', { rejectionReason: reason });

      // Update Airtable
      await airtableService.updateOrderStatus(orderId, 'rejected', {
        'Rejection Reason': reason,
      });

      // Send webhook
      await webhookService.sendUpdate({
        'Customer Name': order['Customer Name'],
        'Chat ID': order['Chat ID'],
        orderId: order.id,
        'Table Name': order['Table Name'],
        Status: 'rejected',
        'Order Items': order['Order Items'],
        'Total Amount': order['Total Amount'],
        Message: `Order rejected: ${reason}`,
        'Kitchen Notes': order['Kitchen Notes'],
        rejectionReason: reason,
        timestamp: new Date().toISOString(),
      });

      toast.success('Order rejected successfully.');
      setRejectionModal({ isOpen: false, orderId: '', orderNumber: '' });
    } catch (error: any) {
      toast.error(`Failed to reject order: ${error.message}`);
      // Revert on error
      moveOrder(orderId, 'new');
    }
  };

  const handleComplete = async (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    const completionTime = new Date().toISOString();

    try {
      // Update locally first
      moveOrder(orderId, 'completed', { actualCompletionTime: completionTime });

      // Update Airtable
      await airtableService.updateOrderStatus(orderId, 'completed', {
        'Completion Time': completionTime,
      });

      // Send webhook
      await webhookService.sendUpdate({
        'Customer Name': order['Customer Name'],
        'Chat ID': order['Chat ID'],
        orderId: order.id,
        'Table Name': order['Table Name'],
        Status: 'completed',
        'Order Items': order['Order Items'],
        'Total Amount': order['Total Amount'],
        Message: 'Order completed',
        'Kitchen Notes': order['Kitchen Notes'],
        actualCompletionTime: completionTime,
        timestamp: new Date().toISOString(),
      });

      toast.success('Order marked as complete!');
    } catch (error: any) {
      toast.error(`Failed to complete order: ${error.message}`);
      // Revert on error
      moveOrder(orderId, 'accepted');
    }
  };

  const handleUpdateNotes = async (orderId: string, notes: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    try {
      // Update locally first
      updateOrderLocally(orderId, { 'Kitchen Notes': notes });

      // Update Airtable
      await airtableService.updateKitchenNotes(orderId, notes);

      toast.success('Kitchen notes updated!');
    } catch (error: any) {
      toast.error(`Failed to update notes: ${error.message}`);
    }
  };

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await fetchOrders();
    setIsRefreshing(false);
    toast.success('Orders refreshed!');
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 p-4">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold">Kitchen Display</h1>
              <p className="text-sm text-gray-400">Real-time order management</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Search table, customer..."
                className="bg-gray-700 text-white px-4 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <button className="p-2 hover:bg-gray-700 rounded-lg">
              <Filter size={20} className="text-gray-400" />
            </button>

            <div className="flex items-center gap-2 px-3 py-2 bg-orange-600 rounded-lg">
              <span className="text-sm font-semibold">Active</span>
              <span className="bg-white text-orange-600 px-2 py-0.5 rounded text-sm font-bold">
                {newOrders.length + acceptedOrders.length}
              </span>
            </div>

            <div className="flex items-center gap-2 px-3 py-2 bg-green-600 rounded-lg">
              <Wifi size={16} />
              <span className="text-sm font-semibold">Connected</span>
            </div>

            <button className="p-2 hover:bg-gray-700 rounded-lg">
              <Volume2 size={20} className="text-gray-400" />
            </button>

            <button className="p-2 hover:bg-gray-700 rounded-lg">
              <Maximize2 size={20} className="text-gray-400" />
            </button>

            <button
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="p-2 hover:bg-gray-700 rounded-lg disabled:opacity-50"
            >
              <RefreshCw
                size={20}
                className={`text-gray-400 ${isRefreshing ? 'animate-spin' : ''}`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto p-6">
        {loading && orders.length === 0 ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          </div>
        ) : (
          <>
            {/* Order Columns */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {/* New Orders */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                      className="w-6 h-6"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">New Orders</h2>
                    <p className="text-sm text-gray-400">{newOrders.length}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {newOrders.length > 0 ? (
                    newOrders.map((order) => (
                      <OrderCard
                        key={order.id}
                        order={order}
                        onAccept={handleAccept}
                        onReject={handleReject}
                        onUpdateNotes={handleUpdateNotes}
                      />
                    ))
                  ) : (
                    <div className="bg-gray-800 rounded-lg p-8 text-center text-gray-400">
                      No orders
                    </div>
                  )}
                </div>
              </div>

              {/* Accepted Orders */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                      className="w-6 h-6"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Accepted</h2>
                    <p className="text-sm text-gray-400">{acceptedOrders.length}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {acceptedOrders.length > 0 ? (
                    acceptedOrders.map((order) => (
                      <OrderCard
                        key={order.id}
                        order={order}
                        onComplete={handleComplete}
                        onUpdateNotes={handleUpdateNotes}
                      />
                    ))
                  ) : (
                    <div className="bg-gray-800 rounded-lg p-8 text-center text-gray-400">
                      No orders
                    </div>
                  )}
                </div>
              </div>

              {/* Rejected Orders */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                      className="w-6 h-6"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Rejected</h2>
                    <p className="text-sm text-gray-400">{rejectedOrders.length}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {rejectedOrders.length > 0 ? (
                    rejectedOrders.map((order) => (
                      <OrderCard
                        key={order.id}
                        order={order}
                        onUpdateNotes={handleUpdateNotes}
                      />
                    ))
                  ) : (
                    <div className="bg-gray-800 rounded-lg p-8 text-center text-gray-400">
                      No orders
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Completed Orders Section */}
            {completedOrders.length > 0 && (
              <CompletedOrders orders={completedOrders} />
            )}
          </>
        )}
      </main>

      {/* Auto-refresh indicator */}
      <div className="fixed bottom-4 left-4 bg-gray-800 px-4 py-2 rounded-lg text-sm text-gray-400">
        Auto-refreshing every 5s
        <div className="text-xs mt-1">
          Shortcuts: <kbd className="bg-gray-700 px-1 rounded">Space</kbd> Refresh •{' '}
          <kbd className="bg-gray-700 px-1 rounded">F</kbd> Fullscreen
        </div>
      </div>

      {/* Rejection Modal */}
      <RejectionModal
        isOpen={rejectionModal.isOpen}
        onClose={() => setRejectionModal({ isOpen: false, orderId: '', orderNumber: '' })}
        onConfirm={confirmRejection}
        orderNumber={rejectionModal.orderNumber}
      />
    </div>
  );
};

export default KitchenDashboard;
