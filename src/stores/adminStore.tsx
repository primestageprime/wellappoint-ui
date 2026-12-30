import { createContext, useContext, createSignal, Accessor } from 'solid-js';
import { type JSX } from '@solidjs/web';
import { createResource, type Resource } from '../utils/resource';
import { useParams } from '@solidjs/router';
import { apiFetch } from '../config/api';
import { checkTokenStatus } from '../services/providerService';
import { listProviderAppointments, type ProviderAppointment } from '../services/appointmentService';

// Types for admin data
export interface AdminConfig {
  name: string;
  title: string;
  email: string;
  phone: string;
  location?: string;
  headshot?: string;
  minimumAppointmentDelay?: number;
  bookingWindowDays?: number;
  adminSheetId?: string;
  availabilityCalendarId?: string;
}

export interface AdminService {
  name: string;
  durations: {
    duration: number;
    price: number;
    description: string;
    prep?: { time: number; steps: string[] };
    cleanup?: { time: number; steps: string[] };
  }[];
}

export interface AdminClient {
  email: string;
  preferredName: string;
  pronouns?: string;
  createdAt: string;
  updatedAt?: string;
  houseCalls: boolean;
  cap: number;
  notes?: string;
  address?: string;
  phone?: string;
}

export interface AdminData {
  username: string;
  config: AdminConfig;
  services: AdminService[];
  clients: AdminClient[];
  appointments: ProviderAppointment[];
}

interface AdminContextValue {
  adminData: Resource<AdminData | null>;
  username: () => string;
  refetch: () => void;
  tokenValid: Accessor<boolean | null>;
}

const AdminContext = createContext<AdminContextValue>();

async function fetchAdminData(username: string): Promise<AdminData | null> {
  try {
    // Fetch provider config from /api/provider endpoint
    let config: AdminConfig = {
      name: username,
      title: '',
      email: '',
      phone: '',
    };
    
    try {
      const providerResponse = await apiFetch(`/api/provider?username=${username}`, undefined, { auth: true });
      if (providerResponse.ok) {
        const providerData = await providerResponse.json();
        if (providerData.success) {
          // Data is at root level, not nested under 'data'
          config = {
            name: providerData.name || username,
            title: providerData.title || '',
            email: providerData.email || '',
            phone: providerData.phone || '',
            location: providerData.location || '',
            headshot: providerData.headshot,
            minimumAppointmentDelay: providerData.minimumAppointmentDelayMinutes,
            bookingWindowDays: providerData.bookingWindowDays,
            adminSheetId: providerData.adminSheetId,
            availabilityCalendarId: providerData.availabilityCalendarId,
          };
        }
      } else {
        console.warn('Provider config response not ok:', providerResponse.status, providerResponse.statusText);
      }
    } catch (e) {
      console.warn('Failed to fetch provider config:', e);
    }
    
    // Fetch services
    let services: AdminService[] = [];
    try {
      const servicesResponse = await apiFetch(`/services?username=${username}`, undefined, { auth: true });
      if (servicesResponse.ok) {
        const servicesData = await servicesResponse.json();
        services = transformServicesToAdmin(servicesData.data || servicesData || []);
      }
    } catch (e) {
      console.warn('Failed to fetch services:', e);
    }
    
    // Fetch clients
    let clients: AdminClient[] = [];
    try {
      const clientsResponse = await apiFetch(
        `/api/clients?username=${username}`,
        undefined,
        { auth: true },
      );
      if (clientsResponse.ok) {
        const clientsData = await clientsResponse.json();
        if (clientsData.success && clientsData.data) {
          clients = clientsData.data.map((c: any) => ({
            email: c.email || '',
            preferredName: c.preferredName || c.name || '',
            pronouns: c.pronouns,
            createdAt: c.createdAt || '',
            updatedAt: c.updatedAt,
            houseCalls: c.houseCalls || false,
            cap: c.appointmentRequestCap || 1,
            notes: c.notes,
            address: c.address,
            phone: c.phone,
          }));
        }
      }
    } catch (e) {
      console.warn('Failed to fetch clients:', e);
    }

    // Fetch upcoming appointments (each carries an appointmentId for cancel/reschedule)
    let appointments: ProviderAppointment[] = [];
    try {
      appointments = await listProviderAppointments(username);
    } catch (e) {
      console.warn('Failed to fetch appointments:', e);
    }

    return {
      username,
      config,
      services,
      clients,
      appointments,
    };
  } catch (error) {
    console.error('Failed to fetch admin data:', error);
    return null;
  }
}

// Transform flat services array to grouped by service name with durations
function transformServicesToAdmin(services: any[]): AdminService[] {
  const serviceMap = new Map<string, AdminService>();
  
  for (const svc of services) {
    const name = svc.name || 'Unknown Service';
    
    if (!serviceMap.has(name)) {
      serviceMap.set(name, { name, durations: [] });
    }
    
    // Parse prep and cleanup from backend format
    // Steps may be comma or newline separated, and may have "-- ", "- ", or "• " prefix
    const parseSteps = (stepsStr: string): string[] => {
      return stepsStr
        .split(/[,\n]/)
        .map((s: string) => s.trim().replace(/^--\s*/, '').replace(/^-\s*/, '').replace(/^•\s*/, ''))
        .filter(Boolean);
    };
    
    const prep = svc.prepMinutes ? {
      time: svc.prepMinutes,
      steps: svc.prepSteps ? parseSteps(svc.prepSteps) : []
    } : undefined;
    
    const cleanup = svc.cleanupMinutes ? {
      time: svc.cleanupMinutes,
      steps: svc.cleanupSteps ? parseSteps(svc.cleanupSteps) : []
    } : undefined;
    
    serviceMap.get(name)!.durations.push({
      duration: svc.duration || 0,
      price: svc.price || 0,
      description: svc.durationDescription || '',
      prep,
      cleanup,
    });
  }
  
  return Array.from(serviceMap.values());
}

export function AdminProvider(props: { children: JSX.Element }) {
  const params = useParams();
  const username = () => params.username as string;

  const [adminData, { refetch }] = createResource(username, fetchAdminData);
  const [tokenValid, setTokenValid] = createSignal<boolean | null>(null);

  // Check token validity asynchronously on load
  const checkToken = async (u: string) => {
    const result = await checkTokenStatus(u);
    setTokenValid(result.isValid);
    return result;
  };

  createResource(username, checkToken);

  // Force re-check if we just completed re-auth (clears stale "invalid" state)
  if (typeof window !== 'undefined' && sessionStorage.getItem('reauth_success')) {
    sessionStorage.removeItem('reauth_success');
    setTimeout(() => {
      const u = username();
      if (u) checkToken(u);
    }, 500);
  }

  const value: AdminContextValue = {
    adminData,
    username,
    refetch,
    tokenValid,
  };

  return (
    <AdminContext value={value}>
      {props.children}
    </AdminContext>
  );
}

export function useAdmin(): AdminContextValue {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}

