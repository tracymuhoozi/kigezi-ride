import type { Place } from '@/data/places';
import { create } from 'zustand';

export type EmergencyContact = { name: string; phone: string }; 
type AccountState = {
  home: Place | null;
  work: Place | null;
  emergencyContact: EmergencyContact | null;
  momoNumber: string; 
  airtelNumber: string; 
  setHome: (place: Place | null) => void;
  setWork: (place: Place | null) => void;
  setEmergencyContact: (contact: EmergencyContact | null) => void;
  setMomoNumber: (phone: string) => void;
  setAirtelNumber: (phone: string) => void;
};

export const useAccountStore = create<AccountState>((set) => ({
  home: null,
  work: null,
  emergencyContact: null,
  momoNumber: '',
  airtelNumber: '',
  setHome: (home) => set({ home }),
  setWork: (work) => set({ work }),
  setEmergencyContact: (emergencyContact) => set({ emergencyContact }),
  setMomoNumber: (momoNumber) => set({ momoNumber }),
  setAirtelNumber: (airtelNumber) => set({ airtelNumber }),
}));

export function cleanUgandaNumber(input: string) {
  let digits = input.replace(/\D/g, '');
  if (digits.startsWith('256')) digits = digits.slice(3);
  else if (digits.startsWith('0')) digits = digits.slice(1);
  return digits;
}
export function toLocalNumber(phone: string) {
  return phone ? `0${phone.slice(4)}` : '';
}