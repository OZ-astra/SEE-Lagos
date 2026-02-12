import React, { useState } from 'react';
import { Order } from '../types';
import { formatCurrency } from '../utils/helpers';
import { ChevronDown, ChevronUp, Clock } from 'lucide-react';

interface CompletedOrdersProps {
  orders: Order[];
}

const CompletedOrders: React.FC<CompletedOrdersProps> = ({ orders }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const formatCompletionTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  return (
    <div className="bg-gray-900 rounded-lg">
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-gray-800 rounded-lg"
      >
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span className="text-white font-semibold">Recently Completed</span>
          <span className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-sm">
            {orders.length}
          </span>
        </div>
        {isExpanded ? (
          <ChevronUp className="text-gray-400" size={20} />
        ) : (
          <ChevronDown className="text-gray-400" size={20} />
        )}
      </button>

      {/* Completed Orders Grid */}
      {isExpanded && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-gray-800 rounded-lg p-4 border border-gray-700 space-y-3"
            >
              {/* Table Number */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {order['Table Name'].replace('Table ', '')}
                  </div>
                  <span className="text-white font-semibold">{order['Table Name']}</span>
                </div>
                <div className="flex items-center gap-1 text-gray-400 text-sm">
                  <Clock size={14} />
                  <span>
                    {order.actualCompletionTime
                      ? formatCompletionTime(order.actualCompletionTime)
                      : '--:--'}
                  </span>
                </div>
              </div>

              {/* Total Amount */}
              <div className="text-white font-bold text-lg">
                {formatCurrency(order['Total Amount'])}
              </div>

              {/* Order Items */}
              <div className="space-y-1">
                {order.items && order.items.length > 0 ? (
                  order.items.map((item, index) => (
                    <div key={index} className="text-gray-300 text-sm flex items-center gap-2">
                      <span className="text-green-400">▸</span>
                      <span>
                        {item.name} ({formatCurrency(item.price)})
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">No items</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CompletedOrders;
