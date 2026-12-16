import { create } from 'zustand';

import type { PaymentMethod, RideType } from '@/features/booking/bookingStore';

export type CompletedTrip = {
  id: string;
  type: RideType;
  pickupName: string;
  destinationName: string;
  payment: PaymentMethod;
  fare: number;
  tip: number;
  distanceKm: number;
  rating: number;
  driverName: string | null;
  completedAt: string;
};

type HistoryState = {
  trips: CompletedTrip[];
  addTrip: (trip: CompletedTrip) => void;
};


export const useHistoryStore = create<HistoryState>((set) => ({
  trips: [],
  addTrip: (trip) => set((state) => ({ trips: [trip, ...state.trips] })),
}));