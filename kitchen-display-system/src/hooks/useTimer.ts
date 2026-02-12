import { useState, useEffect, useCallback, useRef } from 'react';
import { webhookService } from '../services/webhook';
import { WebhookPayload } from '../types';

interface TimerState {
  remainingSeconds: number;
  isExpired: boolean;
  percentage: number;
}

export const useTimer = (
  orderId: string,
  preparationMinutes: number,
  startTime: string,
  onHalfway: () => void,
  onExpired: () => void,
  webhookPayload: Omit<WebhookPayload, 'timerEvent' | 'remainingMinutes' | 'totalPreparationMinutes'>
) => {
  const [timerState, setTimerState] = useState<TimerState>({
    remainingSeconds: 0,
    isExpired: false,
    percentage: 100,
  });

  const halfwayNotifiedRef = useRef(false);
  const expiredNotifiedRef = useRef(false);

  const calculateRemaining = useCallback(() => {
    const endTime = new Date(startTime).getTime() + preparationMinutes * 60 * 1000;
    const now = Date.now();
    const remaining = Math.max(0, Math.floor((endTime - now) / 1000));
    const total = preparationMinutes * 60;
    const percentage = (remaining / total) * 100;

    return {
      remainingSeconds: remaining,
      isExpired: remaining === 0,
      percentage,
    };
  }, [startTime, preparationMinutes]);

  // Send timer milestone webhooks
  const sendTimerWebhook = useCallback(
    async (event: 'timer_set' | 'timer_halfway' | 'timer_expired', remainingMinutes: number) => {
      try {
        await webhookService.sendUpdate({
          ...webhookPayload,
          timerEvent: event,
          remainingMinutes,
          totalPreparationMinutes: preparationMinutes,
          Message: `Timer ${event.replace('timer_', '')} for order ${webhookPayload.orderId}`,
        });
      } catch (error) {
        console.error(`Failed to send ${event} webhook:`, error);
      }
    },
    [webhookPayload, preparationMinutes]
  );

  useEffect(() => {
    // Send initial timer_set webhook
    const sendInitialWebhook = async () => {
      await sendTimerWebhook('timer_set', preparationMinutes);
    };
    sendInitialWebhook();

    const interval = setInterval(() => {
      const state = calculateRemaining();
      setTimerState(state);

      // Check for halfway point (50%)
      if (state.percentage <= 50 && state.percentage > 49 && !halfwayNotifiedRef.current) {
        halfwayNotifiedRef.current = true;
        onHalfway();
        sendTimerWebhook('timer_halfway', preparationMinutes / 2);
      }

      // Check for expiry
      if (state.isExpired && !expiredNotifiedRef.current) {
        expiredNotifiedRef.current = true;
        onExpired();
        sendTimerWebhook('timer_expired', 0);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [calculateRemaining, onHalfway, onExpired, sendTimerWebhook, preparationMinutes]);

  // Save timer state to localStorage
  useEffect(() => {
    const timerKey = `timer_${orderId}`;
    localStorage.setItem(
      timerKey,
      JSON.stringify({
        startTime,
        preparationMinutes,
        halfwayNotified: halfwayNotifiedRef.current,
        expiredNotified: expiredNotifiedRef.current,
      })
    );
  }, [orderId, startTime, preparationMinutes]);

  return timerState;
};
