import axios from 'axios';
import { WebhookPayload } from '../types';

const WEBHOOK_URL = import.meta.env.VITE_WEBHOOK_URL;

const webhookClient = axios.create({
  baseURL: WEBHOOK_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const webhookService = {
  async sendUpdate(payload: WebhookPayload, retries = 3): Promise<void> {
    let lastError: any;

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        await webhookClient.post('', payload);
        console.log('Webhook sent successfully:', payload);
        return;
      } catch (error: any) {
        console.error(`Webhook attempt ${attempt} failed:`, error);
        lastError = error;

        if (attempt < retries) {
          // Exponential backoff: wait 1s, 2s, 4s
          const delay = Math.pow(2, attempt - 1) * 1000;
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    // If all retries failed, throw the last error
    throw new Error(
      `Webhook failed after ${retries} attempts: ${lastError?.message || 'Unknown error'}`
    );
  },
};
