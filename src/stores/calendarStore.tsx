import { createContext, useContext, onSettled } from 'solid-js';
import { type JSX } from '@solidjs/web';
import { createResource, type Resource } from '../utils/resource';
import { useParams } from '@solidjs/router';
import { useAuth } from '../auth/AuthProvider';
import { apiFetch } from '../config/api';

// Raw calendar event structure
export interface CalendarEvent {
  startTime: string;
  endTime: string;
  summary?: string;
  location?: string;
}

export interface CalendarData {
  events: CalendarEvent[];
  fetchedAt: Date;
}

interface CalendarContextValue {
  calendarData: Resource<CalendarData | undefined>;
  refetch: () => void;
}

const CalendarContext = createContext<CalendarContextValue>();

async function fetchCalendarEvents(username: string, email: string): Promise<CalendarData> {
  // Calendar endpoint not implemented yet - skip fetch to avoid 404 errors
  // TODO: Enable calendar fetching when /api/calendar/events endpoint is implemented
  const CALENDAR_ENABLED = false;
  
  if (!CALENDAR_ENABLED) {
    return {
      events: [],
      fetchedAt: new Date()
    };
  }
  
  // Calculate date range
  // TODO: Use provider's bookingWindowDays when calendar endpoint is enabled
  const today = new Date();
  const twoWeeksFromNow = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  
  const formatDateToISO = (date: Date) => date.toISOString().split('T')[0];
  
  const params = new URLSearchParams({
    email: email,
    username: username,
    start: formatDateToISO(today),
    end: formatDateToISO(twoWeeksFromNow)
  });
  
  // Try to fetch calendar events
  try {
    const response = await apiFetch(`/api/calendar/events?${params}`);
    
    if (response.status === 404) {
      return {
        events: [],
        fetchedAt: new Date()
      };
    }
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    return {
      events: data.events || [],
      fetchedAt: new Date()
    };
  } catch (error) {
    console.error('Calendar fetch failed:', error);
    return {
      events: [],
      fetchedAt: new Date()
    };
  }
}

export function CalendarProvider(props: { children: JSX.Element }) {
  const params = useParams();
  const auth = useAuth();
  
  const username = () => params.username as string;
  const userEmail = () => auth.user()?.email;
  
  // Fetch calendar events (raw availability data)
  const [calendarData, { refetch }] = createResource(
    () => {
      const user = userEmail();
      const uname = username();
      return user && uname ? { username: uname, email: user } : null;
    },
    async (params) => {
      if (!params) return undefined;
      return await fetchCalendarEvents(params.username, params.email);
    }
  );
  
  // Auto-refresh every 5 minutes
  onSettled(() => {
    const intervalId = setInterval(() => {
      refetch();
    }, 5 * 60 * 1000); // 5 minutes
    
    return () => clearInterval(intervalId);
  });
  
  const value: CalendarContextValue = {
    calendarData,
    refetch,
  };
  
  return (
    <CalendarContext value={value}>
      {props.children}
    </CalendarContext>
  );
}

export function useCalendar(): CalendarContextValue {
  const context = useContext(CalendarContext);
  if (!context) {
    throw new Error('useCalendar must be used within a CalendarProvider');
  }
  return context;
}

