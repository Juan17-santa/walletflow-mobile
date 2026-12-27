import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { categories, categoryIds, defaultIds, type CategoryId } from '../transactions/categories';
import { track } from './operations';

export const PREFERENCES_KEY = '@walletflow/preferences';
type Mode = 'dark' | 'light';
interface Preferences {
    mode: Mode;
    active: CategoryId[];
}
interface State extends Preferences {
    status: 'loading' | 'ready' | 'error';
    hydrate: () => Promise<void>;
    setMode: (mode: Mode) => Promise<void>;
    setCategory: (id: CategoryId, enabled: boolean) => Promise<void>;
}

function valid(active: CategoryId[]) {
    return active.some(id => categories[id].type === 'income') &&
        active.some(id => categories[id].type === 'expense');
}

export const usePreferences = create<State>((set, get) => {
    let hydration: Promise<void> | undefined;
    let writes = Promise.resolve();
    let confirmed: Preferences | undefined;

    function update(next: Preferences) {
        return track(() => {
            const { status, mode, active } = get();
            if (status !== 'ready') return Promise.reject(new Error('Preferencias no disponibles.'));
            if (!valid(next.active)) return Promise.reject(new Error('Mantén al menos una categoría de cada tipo.'));
            if (mode === next.mode && active === next.active) return Promise.resolve();

            // El switch controlado necesita el nuevo valor en el mismo evento.
            confirmed ??= { mode, active };
            set(next);
            const operation: Promise<void> = writes.then(async () => {
                try {
                    await AsyncStorage.setItem(PREFERENCES_KEY, JSON.stringify(next));
                    confirmed = next;
                } catch (error) {
                    // Una escritura posterior incluye todas las preferencias pendientes.
                    if (writes === tail && confirmed) {
                        set(confirmed);
                        throw error;
                    }
                } finally {
                    if (writes === tail) confirmed = undefined;
                }
            });
            const tail = operation.catch(() => { });
            writes = tail;
            return operation;
        });
    }

    return {
        mode: 'dark',
        active: defaultIds,
        status: 'loading',
        hydrate: () => {
            if (get().status === 'ready') return Promise.resolve();
            if (hydration) return hydration;
            set({ status: 'loading' });
            hydration = track(async () => {
                const raw = await AsyncStorage.getItem(PREFERENCES_KEY);
                const data = raw === null ? null : JSON.parse(raw);
                const active = Array.isArray(data?.active) ? categoryIds.filter(id => data.active.includes(id)) : defaultIds;
                set({ mode: data?.mode === 'light' ? 'light' : 'dark', active: valid(active) ? active : defaultIds, status: 'ready' });
            }).catch(() => set({ status: 'error' })).finally(() => { hydration = undefined; });
            return hydration;
        },
        setMode: mode => update({ mode, active: get().active }),
        setCategory: (id, enabled) => {
            const { mode, active } = get();
            if (active.includes(id) === enabled) return Promise.resolve();
            return update({ mode, active: enabled ? [...active, id] : active.filter(key => key !== id) });
        },
    };
});
