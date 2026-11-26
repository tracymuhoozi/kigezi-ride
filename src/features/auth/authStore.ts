import { create } from 'zustand';

export type User = {
  phone: string;
  fullName: string;
  email?: string;
};

type AuthState = {
  user: User | null;
  signIn: (phone: string) => void;
  updateProfile: (fullName: string, email?: string) => void;
  signOut: () => void;
};

// The signed-in user, shared by every screen.
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  signIn: (phone) => set({ user: { phone, fullName: '' } }),
  updateProfile: (fullName, email) =>
    set((state) => (state.user ? { user: { ...state.user, fullName, email } } : state)),
  signOut: () => set({ user: null }),
}));