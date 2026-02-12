import React, { useState } from 'react';
import { Order } from '../types';
import { formatCurrency } from '../utils/helpers';
import { ChevronDown, ChevronUp, Clock } from 'lucide-react';
import Timer from './Timer';

interface OrderCardProps {
  order: Order;
  onAccept?: (orderId: string, prepTime: number) => void;
  onReject?: (orderId: string, reason: string) => void;
  onComplete?: (orderId: string) => void;
  onUpdateNotes?: (orderId: string, notes: string) => void;
}

const OrderCard: React.FC<OrderCardProps> = ({
  order,
  onAccept,
  onReject,
  onComplete,
  onUpdateNotes,
}) => {
  const [showCustomerDetails, setShowCustomerDetails] = useState(false);
  const [showCustomerNotes, setShowCustomerNotes] = useState(false);
  const [selectedPrepTime, setSelectedPrepTime] = useState<number | null>(null);
  const [kitchenNotes, setKitchenNotes] = useState(order['Kitchen Notes'] || '');
  const [isEditingNotes, setIsEditingNotes] = useState(false);

  const prepTimeOptions = [5, 10, 15, 20, 30, 45, 60];

  const handleAccept = () => {
    if (selectedPrepTime && onAccept) {
      onAccept(order.id, selectedPrepTime);
    }
  };

  const handleSaveNotes = () => {
    if (onUpdateNotes) {
      onUpdateNotes(order.id, kitchenNotes);
    }
    setIsEditingNotes(false);
  };

  return (
    <div className="bg-gray-800 rounded-lg p-4 border-l-4 border-orange-500 space-y-3">
      {/* Table Number Header */}
      <div className="bg-orange-500 rounded-lg py-3 px-4 text-center">
        <h3 className="text-xl font-bold text-white">{order['Table Name']}</h3>
      </div>

      {/* Order Number and Time */}
      <div className="flex justify-between items-center text-gray-300 text-sm">
        <span className="font-semibold">#{order.id.slice(-3)}</span>
        <span className="flex items-center gap-1">
          <Clock size={14} />
          --:--
        </span>
      </div>

      {/* Payment Status */}
      <div className="flex gap-2">
        <span className="px-3 py-1 bg-yellow-900 text-yellow-300 text-xs rounded-full">
          Payment Pending
        </span>
      </div>

      {/* Customer Details Toggle */}
      <button
        onClick={() => setShowCustomerDetails(!showCustomerDetails)}
        className="flex items-center gap-2 text-gray-400 text-sm hover:text-gray-300"
      >
        {showCustomerDetails ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        Show customer details
      </button>

      {showCustomerDetails && (
        <div className="bg-gray-700 rounded p-3 space-y-1 text-sm">
          <p className="text-gray-300">
            <span className="font-semibold">Name:</span> {order['Customer Name']}
          </p>
          <p className="text-gray-300">
            <span className="font-semibold">Phone:</span> {order['Phone Number']}
          </p>
        </div>
      )}

      {/* Customer Notes */}
      {order['Customer Notes'] && (
        <>
          <button
            onClick={() => setShowCustomerNotes(!showCustomerNotes)}
            className="flex items-center gap-2 text-blue-400 text-sm hover:text-blue-300"
          >
            {showCustomerNotes ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            Customer Notes
          </button>

          {showCustomerNotes && (
            <div className="bg-blue-900/30 rounded p-3 text-sm text-blue-200 border border-blue-700">
              {order['Customer Notes']}
            </div>
          )}
        </>
      )}

      {/* Order Items */}
      <div className="space-y-2">
        <h4 className="text-sm font-semibold text-gray-300 uppercase">Order Items</h4>
        {order.items && order.items.length > 0 ? (
          order.items.map((item, index) => (
            <div key={index} className="flex items-center gap-2 text-gray-300">
              <span className="bg-orange-600 text-white px-2 py-1 rounded text-xs font-bold">
                {item.quantity}x
              </span>
              <span className="flex-1">{item.name}</span>
              <span className="text-sm">({formatCurrency(item.price)})</span>
            </div>
          ))
        ) : (
          <p className="text-gray-400 text-sm">No items</p>
        )}
      </div>

      {/* Total Amount */}
      <div className="flex justify-between items-center pt-2 border-t border-gray-700">
        <span className="text-gray-300 font-semibold">Total Amount</span>
        <span className="text-white text-lg font-bold">
          {formatCurrency(order['Total Amount'])}
        </span>
      </div>

      {/* Kitchen Notes */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <h4 className="text-sm font-semibold text-gray-300">Kitchen Notes</h4>
          {!isEditingNotes && (
            <button
              onClick={() => setIsEditingNotes(true)}
              className="text-xs text-blue-400 hover:text-blue-300"
            >
              {kitchenNotes ? 'Edit' : 'Add'}
            </button>
          )}
        </div>
        {isEditingNotes ? (
          <div className="space-y-2">
            <textarea
              value={kitchenNotes}
              onChange={(e) => setKitchenNotes(e.target.value)}
              className="w-full bg-gray-700 text-white rounded p-2 text-sm"
              rows={3}
              placeholder="Add notes for this order..."
            />
            <div className="flex gap-2">
              <button
                onClick={handleSaveNotes}
                className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-xs rounded"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setKitchenNotes(order['Kitchen Notes'] || '');
                  setIsEditingNotes(false);
                }}
                className="px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white text-xs rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          kitchenNotes && (
            <div className="bg-gray-700 rounded p-2 text-sm text-gray-300">
              {kitchenNotes}
            </div>
          )
        )}
      </div>

      {/* Preparation Time Selection (New Orders) */}
      {order.Status === 'new' && (
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-300">Prep Time (minutes)</label>
          <select
            value={selectedPrepTime || ''}
            onChange={(e) => setSelectedPrepTime(Number(e.target.value))}
            className="w-full bg-gray-700 text-white rounded p-2"
          >
            <option value="">Select time...</option>
            {prepTimeOptions.map((time) => (
              <option key={time} value={time}>
                {time} minutes
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Timer Display (Accepted Orders) */}
      {order.Status === 'accepted' && order.preparationTime && order.timerStartedAt && (
        <Timer
          orderId={order.id}
          preparationMinutes={order.preparationTime}
          startTime={order.timerStartedAt}
          order={order}
        />
      )}

      {/* Action Buttons */}
      <div className="flex gap-2 pt-2">
        {order.Status === 'new' && (
          <>
            <button
              onClick={handleAccept}
              disabled={!selectedPrepTime}
              className={`flex-1 py-2 rounded font-semibold flex items-center justify-center gap-2 ${
                selectedPrepTime
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : 'bg-gray-600 text-gray-400 cursor-not-allowed'
              }`}
            >
              ✓ Accept Order
            </button>
            <button
              onClick={() => onReject && onReject(order.id, '')}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded font-semibold"
            >
              ✗
            </button>
          </>
        )}

        {order.Status === 'accepted' && onComplete && (
          <button
            onClick={() => onComplete(order.id)}
            className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold"
          >
            Mark as Complete
          </button>
        )}

        {order.Status === 'rejected' && order.rejectionReason && (
          <div className="w-full p-2 bg-red-900/30 border border-red-700 rounded text-red-200 text-sm">
            <span className="font-semibold">Rejected:</span> {order.rejectionReason}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderCard;
