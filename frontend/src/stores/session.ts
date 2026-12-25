import { create } from 'zustand';

type SessionState = {
  accessToken: string | null;
  setAccessToken: (token: string | null) => void;
};

/** Session memory for the auth module. The refresh credential belongs to the HTTP-only cookie. */
export const useSession = create<SessionState>((set) => ({
  accessToken: null,
  setAccessToken: (accessToken) => set({ accessToken }),
}));
