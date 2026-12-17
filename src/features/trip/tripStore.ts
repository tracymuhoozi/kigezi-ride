import { Alert } from 'react-native';
import { create } from 'zustand';

import type { Driver } from '@/data/drivers';
import type { Place } from '@/data/places';
import { apiRequest } from '@/features/api';
import type { PaymentMethod, RideType } from '@/features/booking/bookingStore';

export type TripStatus = 'searching' | 'accepted' | 'arrived' | 'in_progress' | 'completed' | 'cancelled';

export type LatLng = { latitude: number; longitude: number };

export type Trip = {
  id: string;
  type: RideType;
  pickup: Place;
  destination: Place;
  payment: PaymentMethod;
  fare: number;
  distanceKm: number;
  status: TripStatus;
  driver: Driver | null;
  driverLocation: LatLng | null;
  etaMinutes: number | null;
};

type NewTrip = Pick<Trip, 'type' | 'pickup' | 'destination' | 'payment' | 'fare' | 'distanceKm'>;

type TripState = {
  trip: Trip | null;
  requestTrip: (input: NewTrip) => void;
  cancelTrip: () => void;
  clearTrip: () => void;
};

type ServerTrip = {
  id: number;
  driver_id: number | null;
  type: RideType;
  pickup_name: string;
  pickup_lat: number;
  pickup_lng: number;
  destination_name: string;
  destination_lat: number;
  destination_lng: number;
  payment: PaymentMethod;
  fare: number;
  distance_km: number;
  stage: string;
  driver_name: string | null;
  driver_phone: string | null;
  driver_plate: string | null;
  driver_vehicle: string | null;
  driver_rating: number | null;
  driver_trips: number | null;
};

const POLL_MS = 3000;

const STAGE_TO_STATUS: Record<string, TripStatus> = {
  searching: 'searching',
  to_pickup: 'accepted',
  arrived: 'arrived',
  in_progress: 'in_progress',
  completed: 'completed',
  cancelled: 'cancelled',
};

let pollTimer: ReturnType<typeof setInterval> | null = null;

function stopPolling() {
  if (pollTimer) clearInterval(pollTimer);
  pollTimer = null;
}

function toPlace(id: string, name: string, latitude: number, longitude: number): Place {
  return { id, name, area: '', latitude, longitude };
}

function toTrip(s: ServerTrip): Trip {
  const pickup = toPlace(`pickup-${s.id}`, s.pickup_name, s.pickup_lat, s.pickup_lng);
  const destination = toPlace(`destination-${s.id}`, s.destination_name, s.destination_lat, s.destination_lng);

  const driver: Driver | null =
    s.driver_id && s.driver_name
      ? {
          id: String(s.driver_id),
          fullName: s.driver_name,
          phone: s.driver_phone ?? '',
          plate: s.driver_plate ?? '',
          vehicle: s.driver_vehicle ?? '',
          colour: '',
          rating: s.driver_rating ?? 5,
          trips: s.driver_trips ?? 0,
          latitude: pickup.latitude,
          longitude: pickup.longitude,
        }
      : null;

  return {
    id: String(s.id),
    type: s.type,
    pickup,
    destination,
    payment: s.payment,
    fare: s.fare,
    distanceKm: s.distance_km,
    status: STAGE_TO_STATUS[s.stage] ?? 'searching',
    driver,
    driverLocation: null,
    etaMinutes: null,
  };
}

function startPolling(tripId: string) {
  stopPolling();
  pollTimer = setInterval(async () => {
    try {
      const data = await apiRequest<ServerTrip>('GET', `/trips/${tripId}`);
      const current = useTripStore.getState().trip;
      if (!current || current.id !== tripId) {
        stopPolling();
        return;
      }
      const next = toTrip(data);
      useTripStore.setState({ trip: next });
      if (next.status === 'completed' || next.status === 'cancelled') stopPolling();
    } catch {

    }
  }, POLL_MS);
}

export const useTripStore = create<TripState>((set, get) => ({
  trip: null,

  requestTrip: (input) => {
    stopPolling();
    set({
      trip: {
        id: 'pending',
        type: input.type,
        pickup: input.pickup,
        destination: input.destination,
        payment: input.payment,
        fare: input.fare,
        distanceKm: input.distanceKm,
        status: 'searching',
        driver: null,
        driverLocation: null,
        etaMinutes: null,
      },
    });

    apiRequest<ServerTrip>('POST', '/trips', {
      type: input.type,
      pickup: {
        name: input.pickup.name,
        latitude: input.pickup.latitude,
        longitude: input.pickup.longitude,
      },
      destination: {
        name: input.destination.name,
        latitude: input.destination.latitude,
        longitude: input.destination.longitude,
      },
      payment: input.payment,
      fare: input.fare,
      distance_km: input.distanceKm,
    })
      .then((data) => {
        set({ trip: toTrip(data) });
        startPolling(String(data.id));
      })
      .catch((error: Error) => {
        set({ trip: null });
        Alert.alert('Could not request your ride', error.message);
      });
  },

  cancelTrip: () => {
    const trip = get().trip;
    if (!trip || trip.id === 'pending') return;

    apiRequest<ServerTrip>('POST', `/trips/${trip.id}/cancel`)
      .then((data) => set({ trip: toTrip(data) }))
      .catch((error: Error) => Alert.alert('Could not cancel', error.message));
  },

  clearTrip: () => {
    stopPolling();
    set({ trip: null });
  },
}));