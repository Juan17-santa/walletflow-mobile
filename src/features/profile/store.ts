import { create } from 'zustand';
import { getUserName, removeUserName, setUserName } from './storage';

interface UserState {
    name: string | null;
    hydrated: boolean;
    hydrate: () => Promise<string | null>;
    saveName: (name: string) => Promise<void>;
    clearName: () => Promise<void>;
}

export const useUserStore = create<UserState>((set) => ({
    name: null,
    hydrated: false,
    hydrate: async () => {
        const name = await getUserName();
        set({ name, hydrated: true });
        return name;
    },
    saveName: async (name) => {
        const cleanName = name.trim();
        await setUserName(cleanName);
        set({ name: cleanName, hydrated: true });
    },
    clearName: async () => {
        await removeUserName();
        set({ name: null, hydrated: true });
    },
}));
