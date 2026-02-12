import React, { useEffect, useRef } from 'react';
import { useTimer } from '../hooks/useTimer';
import { formatTime, getTimerColor } from '../utils/helpers';
import { Order } from '../types';

interface TimerProps {
  orderId: string;
  preparationMinutes: number;
  startTime: string;
  order: Order;
}

const Timer: React.FC<TimerProps> = ({ orderId, preparationMinutes, startTime, order }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const halfwayAudioRef = useRef<HTMLAudioElement | null>(null);

  const playHalfwaySound = () => {
    if (halfwayAudioRef.current) {
      halfwayAudioRef.current.play().catch((e) => console.error('Error playing halfway sound:', e));
    }
  };

  const playExpiredSound = () => {
    if (audioRef.current) {
      audioRef.current.play().catch((e) => console.error('Error playing expired sound:', e));
    }
  };

  const timerState = useTimer(
    orderId,
    preparationMinutes,
    startTime,
    playHalfwaySound,
    playExpiredSound,
    {
      'Customer Name': order['Customer Name'],
      'Chat ID': order['Chat ID'],
      orderId: order.id,
      'Table Name': order['Table Name'],
      Status: order.Status,
      'Order Items': order['Order Items'],
      'Total Amount': order['Total Amount'],
      Timer: preparationMinutes,
      Message: '',
      'Kitchen Notes': order['Kitchen Notes'],
      timestamp: new Date().toISOString(),
    }
  );

  const timerColor = getTimerColor(timerState.percentage);

  return (
    <div className="space-y-2">
      {/* Timer Display */}
      <div
        className={`text-center py-4 px-6 rounded-lg bg-gray-900 ${
          timerState.isExpired ? 'animate-pulse' : ''
        }`}
      >
        <div className="text-xs text-gray-400 mb-1">Time Remaining</div>
        <div className={`text-4xl font-bold ${timerColor}`}>
          {formatTime(timerState.remainingSeconds)}
        </div>
        <div className="text-xs text-gray-400 mt-1">
          {timerState.percentage.toFixed(0)}% remaining
        </div>
      </div>

      {/* Audio elements */}
      <audio ref={audioRef} src="/sounds/timer-expired.mp3" preload="auto" />
      <audio ref={halfwayAudioRef} src="/sounds/timer-halfway.mp3" preload="auto" />

      {timerState.isExpired && (
        <div className="text-center text-red-400 text-sm font-semibold animate-pulse">
          ⚠ Time's Up! Complete this order.
        </div>
      )}
    </div>
  );
};

export default Timer;
