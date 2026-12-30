import { createContext, useContext, createMemo } from 'solid-js';
import { type JSX } from '@solidjs/web';
import { createStore } from 'solid-js';
import { getBookingState, type BookingState, type BookingStateMachineResult } from '../utils/bookingStateMachine';

interface BookingActions {
  selectService: (serviceName: string) => void;
  unselectService: () => void;
  selectDuration: (duration: number) => void;
  unselectDuration: () => void;
  selectSlot: (slot: any) => void;
  goBackToSlots: () => void;
  setSubmitting: (isSubmitting: boolean) => void;
  setConfirmed: (confirmed: boolean) => void;
  reset: () => void;
}

interface BookingContextValue {
  state: BookingState;
  actions: BookingActions;
  currentStep: () => BookingStateMachineResult;
}

const BookingContext = createContext<BookingContextValue>();

export function BookingProvider(props: { children: JSX.Element }) {
  const [state, setState] = createStore<BookingState>({
    selectedService: null,
    selectedDuration: null,
    selectedSlot: null,
    isLoadingSlots: false,
    isSubmitting: false,
    appointmentConfirmed: null,
  });

  // Derived state using the state machine - use createMemo for proper reactivity
  const stepMemo = createMemo(() => {
    const result = getBookingState(state);
    return result;
  });
  
  const currentStep = () => stepMemo();

  const actions: BookingActions = {
    selectService: (serviceName: string) => {
      setState((s) => {
        Object.assign(s, {
        selectedService: serviceName,
        selectedDuration: null,
        selectedSlot: null,
        appointmentConfirmed: null,
        });
      });
    },

    unselectService: () => {
      setState((s) => {
        Object.assign(s, {
        selectedService: null,
        selectedDuration: null,
        selectedSlot: null,
        appointmentConfirmed: null,
        });
      });
    },

    selectDuration: (duration: number) => {
      setState((s) => { s.selectedDuration = duration; });
      setState((s) => { s.selectedSlot = null; });
      setState((s) => { s.isLoadingSlots = true; });
      
      // Reset loading after slot calculation (happens in useAvailability)
      setTimeout(() => setState((s) => { s.isLoadingSlots = false; }), 100);
    },

    unselectDuration: () => {
      setState((s) => {
        Object.assign(s, {
        selectedDuration: null,
        selectedSlot: null,
        });
      });
    },

    selectSlot: (slot: any) => {
      setState((s) => { s.selectedSlot = slot; });
    },

    goBackToSlots: () => {
      setState((s) => { s.selectedSlot = null; });
    },

    setSubmitting: (isSubmitting: boolean) => {
      setState((s) => { s.isSubmitting = isSubmitting; });
    },

    setConfirmed: (confirmed: boolean) => {
      setState((s) => { s.appointmentConfirmed = confirmed; });
    },

    reset: () => {
      setState((s) => {
        Object.assign(s, {
        selectedService: null,
        selectedDuration: null,
        selectedSlot: null,
        isLoadingSlots: false,
        isSubmitting: false,
        appointmentConfirmed: null,
        });
      });
    },
  };

  const value: BookingContextValue = {
    state,
    actions,
    currentStep,
  };

  return (
    <BookingContext value={value}>
      {props.children}
    </BookingContext>
  );
}

export function useBooking(): BookingContextValue {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
}

