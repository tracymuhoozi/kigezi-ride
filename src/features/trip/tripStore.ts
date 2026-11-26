import { create } from 'zustand';

import { DRIVERS, type Driver } from '@/data/drivers';
import type { Place } from '@/data/places';
import type { PaymentMethod, RideType } from '@/features/booking/bookingStore';
import { distanceKm } from '@/utils/fare';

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


const TICK_MS = 1000;
const SEARCH_TICKS = 4; // looking for a driver
const APPROACH_TICKS = 15; // driver riding to the pickup
const WAIT_TICKS = 5; // driver waiting at the pickup
const RIDE_TICKS = 20; // the trip itself

let timer: ReturnType<typeof setInterval> | null = null;

function stopTimer() {
  if (timer) clearInterval(timer);
  timer = null;
}

function toPoint(place: Place): LatLng {
  return { latitude: place.latitude, longitude: place.longitude };
}

// Point a fraction t (0 to 1) of the way from a to b.
function between(a: LatLng, b: LatLng, t: number): LatLng {
  return {
    latitude: a.latitude + (b.latitude - a.latitude) * t,
    longitude: a.longitude + (b.longitude - a.longitude) * t,
  };
}

// A point about `km` away from p in a random direction.
function nearby(p: LatLng, km: number): LatLng {
  const angle = Math.random() * 2 * Math.PI;
  return {
    latitude: p.latitude + (Math.sin(angle) * km) / 111,
    longitude: p.longitude + (Math.cos(angle) * km) / 111,
  };
}

function minutesFor(km: number) {
  return Math.max(1, Math.ceil(((km * 1.3) / 25) * 60));
}

function nearestDriver(p: LatLng): Driver {
  return DRIVERS.reduce((best, d) => (distanceKm(d, p) < distanceKm(best, p) ? d : best));
}

export const useTripStore = create<TripState>((set, get) => ({
  trip: null,

  requestTrip: (input) => {
    stopTimer();
    set({
      trip: {
        ...input,
        id: `trip_${Date.now()}`,
        status: 'searching',
        driver: null,
        driverLocation: null,
        etaMinutes: null,
      },
    });

    const pickup = toPoint(input.pickup);
    const destination = toPoint(input.destination);
    const approachStart = nearby(pickup, 1.2);
    const approachMinutes = minutesFor(distanceKm(approachStart, pickup));
    const rideMinutes = minutesFor(distanceKm(pickup, destination));

    const accepted = SEARCH_TICKS;
    const arrived = accepted + APPROACH_TICKS;
    const started = arrived + WAIT_TICKS;
    const finished = started + RIDE_TICKS;
    let tick = 0;

    timer = setInterval(() => {
      const trip = get().trip;
      if (!trip || trip.status === 'cancelled') {
        stopTimer();
        return;
      }
      tick += 1;

      if (tick === accepted) {
        set({
          trip: {
            ...trip,
            status: 'accepted',
            driver: nearestDriver(pickup),
            driverLocation: approachStart,
            etaMinutes: approachMinutes,
          },
        });
      } else if (tick > accepted && tick < arrived) {
        const t = (tick - accepted) / APPROACH_TICKS;
        set({
          trip: {
            ...trip,
            driverLocation: between(approachStart, pickup, t),
            etaMinutes: Math.max(1, Math.ceil(approachMinutes * (1 - t))),
          },
        });
      } else if (tick === arrived) {
        set({ trip: { ...trip, status: 'arrived', driverLocation: pickup, etaMinutes: null } });
      } else if (tick === started) {
        set({ trip: { ...trip, status: 'in_progress', etaMinutes: rideMinutes } });
      } else if (tick > started && tick < finished) {
        const t = (tick - started) / RIDE_TICKS;
        set({
          trip: {
            ...trip,
            driverLocation: between(pickup, destination, t),
            etaMinutes: Math.max(1, Math.ceil(rideMinutes * (1 - t))),
          },
        });
      } else if (tick >= finished) {
        stopTimer();
        set({ trip: { ...trip, status: 'completed', driverLocation: destination, etaMinutes: null } });
      }
    }, TICK_MS);
  },

  cancelTrip: () => {
    stopTimer();
    set((state) => (state.trip ? { trip: { ...state.trip, status: 'cancelled' } } : state));
  },

  clearTrip: () => {
    stopTimer();
    set({ trip: null });
  },
}));