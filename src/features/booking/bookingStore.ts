import { create } from 'zustand';

import type { Place } from '@/data/places';

export type RideType = 'ride' | 'delivery';
export type PaymentMethod = 'mtn' | 'airtel' | 'cash';

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  mtn: 'MTN MoMo',
  airtel: 'Airtel Money',
  cash: 'Cash',
};

type BookingState = {
  type: RideType;
  pickup: Place | null;
  destination: Place | null;
  payment: PaymentMethod;
  start: (type: RideType, destination?: Place) => void;
  setType: (type: RideType) => void;
  setPickup: (place: Place) => void;
  setDestination: (place: Place) => void;
  swap: () => void;
  setPayment: (payment: PaymentMethod) => void;
};

// The ride or delivery the rider is about to book.
export const useBookingStore = create<BookingState>((set) => ({
  type: 'ride',
  pickup: null,
  destination: null,
  payment: 'mtn',
  start: (type, destination) => set({ type, pickup: null, destination: destination ?? null }),
  setType: (type) => set({ type }),
  setPickup: (pickup) => set({ pickup }),
  setDestination: (destination) => set({ destination }),
  swap: () => set((state) => ({ pickup: state.destination, destination: state.pickup })),
  setPayment: (payment) => set({ payment }),
}));