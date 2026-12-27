import { track } from '../settings/operations';
import { create } from 'zustand';
import { getUserName, setUserName } from './storage';

interface UserState {
    name: string | null;
    hydrated: boolean;
    hydrate: () => Promise<string | null>;
    saveName: (name: string) => Promise<void>;
}

export const useUserStore = create<UserState>((set) => ({
    name: null,
    hydrated: false,
    hydrate: () => track(async () => {
        const name = await getUserName();
        set({ name, hydrated: true });
        return name;
    }),
    saveName: (name) => track(async () => {
        const cleanName = name.trim();
        await setUserName(cleanName);
        set({ name: cleanName, hydrated: true });
    }),
}));
