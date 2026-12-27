import { track } from '../settings/operations';
import { usePreferences } from '../settings/preferences';
import { create } from 'zustand';
import { sortTransactions, validateTransaction, type Transaction, type TransactionDraft } from './model';
import { InvalidHistory, readTransactions, writeTransactions } from './storage';

interface TransactionState {
    items: Transaction[];
    readError: string | null;
    status: 'loading' | 'ready' | 'error';
    historyRevision: number;
    requestAll: () => void;
    hydrate: () => Promise<void>;
    save: (draft: TransactionDraft, id?: string) => Promise<void>;
    remove: (id: string) => Promise<void>;
}

export const useTransactionStore = create<TransactionState>((set, get) => {
    let hydration: Promise<void> | undefined;
    let writes = Promise.resolve();

    function commit(update: (items: Transaction[]) => Transaction[]) {
        const operation = track(() => writes.then(async () => {
            if (get().status !== 'ready') throw new Error('Los movimientos aún no están disponibles.');
            const items = update(get().items);
            await writeTransactions(items);
            set({ items });
        }));
        writes = operation.catch(() => {});
        return operation;
    }

    return {
        items: [],
        readError: null,
        status: 'loading',
        historyRevision: 0,
        requestAll: () => set((state) => ({ historyRevision: state.historyRevision + 1 })),
        hydrate: () => {
            if (get().status === 'ready') return Promise.resolve();
            if (hydration) return hydration;
            set({ status: 'loading', readError: null });
            hydration = track(() => readTransactions()
                .then((items) => set({ items: sortTransactions(items), status: 'ready' }))
                .catch(error => set({
                    status: 'error',
                    readError: error instanceof InvalidHistory
                        ? error.message + ' El historial se conserva sin cambios. Reintenta la lectura.'
                        : 'No se pudieron leer los movimientos. Inténtalo de nuevo.',
                })))
                .finally(() => { hydration = undefined; });
            return hydration;
        },
        save: (draft, id) => commit((items) => {
            const error = validateTransaction(draft);
            if (error) throw new Error(error);

            const timestamp = new Date().toISOString();
            const previous = id ? items.find((item) => item.id === id) : undefined;
            if (id && !previous) throw new Error('El movimiento ya no existe.');
            if (previous?.category !== draft.category && !usePreferences.getState().active.includes(draft.category)) {
                throw new Error('Selecciona una categoría activa.');
            }

            let newId = previous?.id ?? Date.now().toString(36);
            if (!previous) {
                const prefix = newId;
                let suffix = 0;
                while (items.some((item) => item.id === newId)) {
                    newId = `${prefix}-${++suffix}`;
                }
            }

            const item = {
                ...draft,
                description: draft.description.trim(),
                id: newId,
                createdAt: previous?.createdAt ?? timestamp,
                updatedAt: timestamp,
            };

            return sortTransactions([...items.filter((record) => record.id !== item.id), item]);
        }),
        remove: (id) => commit((items) => items.filter((item) => item.id !== id)),
    };
});
