import type { AvailableSlot, AvailabilityResponse } from '../types/global';
import { formatDateToISO } from '../utils/dateUtils';
import { apiFetch } from '../config/api';

// Re-export types from global
export type { AvailableSlot, AvailabilityResponse };

export async function getAvailableSlots(
  service: string,
  duration: number,
  email: string,
  provider?: string,
  bookingWindowDays: number = 14,
): Promise<AvailableSlot[]> {
  try {

    // Validate inputs
    if (!service || !duration || !email) {
      throw new Error(`Missing required parameters: service=${service}, duration=${duration}, email=${email}`);
    }

    // Format dates as YYYY-MM-DD
    const today = new Date();
    const endDate = new Date(Date.now() + bookingWindowDays * 24 * 60 * 60 * 1000);

    const params = new URLSearchParams({
      service: String(service),
      duration: String(duration),
      email: String(email),
      start: formatDateToISO(today),
      end: formatDateToISO(endDate),
    });
    
    if (provider) {
      params.set('username', provider);
    }

    const response = await apiFetch(`/availability?${params}`, undefined, { auth: true });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Availability response error:', errorText);
      throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
    }
    
    const data = await response.json();
    return data.data as AvailableSlot[];
  } catch (error) {
    console.error('Failed to fetch available slots:', error);
    throw error;
  }
}
