import axios from 'axios';
import { Order } from '../types';

const AIRTABLE_API_KEY = import.meta.env.VITE_AIRTABLE_API_KEY;
const AIRTABLE_BASE_ID = import.meta.env.VITE_AIRTABLE_BASE_ID;
const AIRTABLE_TABLE_NAME = import.meta.env.VITE_AIRTABLE_TABLE_NAME;

const airtableClient = axios.create({
  baseURL: `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}`,
  headers: {
    Authorization: `Bearer ${AIRTABLE_API_KEY}`,
    'Content-Type': 'application/json',
  },
});

export const airtableService = {
  // Fetch all orders from Airtable
  async fetchOrders(): Promise<Order[]> {
    try {
      const response = await airtableClient.get(`/${AIRTABLE_TABLE_NAME}`, {
        params: {
          // You can add filtering here if needed
          // filterByFormula: "{Status} = 'new'",
        },
      });

      return response.data.records.map((record: any) => ({
        id: record.id,
        ...record.fields,
      }));
    } catch (error) {
      console.error('Error fetching orders from Airtable:', error);
      throw error;
    }
  },

  // Update order status in Airtable
  async updateOrderStatus(
    recordId: string,
    status: string,
    additionalFields?: Record<string, any>
  ): Promise<void> {
    try {
      await airtableClient.patch(`/${AIRTABLE_TABLE_NAME}/${recordId}`, {
        fields: {
          Status: status,
          ...additionalFields,
        },
      });
    } catch (error) {
      console.error('Error updating order in Airtable:', error);
      throw error;
    }
  },

  // Update kitchen notes in Airtable
  async updateKitchenNotes(recordId: string, notes: string): Promise<void> {
    try {
      await airtableClient.patch(`/${AIRTABLE_TABLE_NAME}/${recordId}`, {
        fields: {
          'Kitchen Notes': notes,
        },
      });
    } catch (error) {
      console.error('Error updating kitchen notes in Airtable:', error);
      throw error;
    }
  },
};
