import { track } from '../settings/operations';
import { useEffect } from 'react';
import { create } from 'zustand';
import { dateKey, summarize } from '../transactions/model';
import { useTransactionStore } from '../transactions/store';
import { checkEntry, checkGoal, reserved, saved, type Entry, type Goal, type GoalDraft } from './model';
import { readGoals, writeGoals } from './storage';

interface GoalState {
    goals: Goal[];
    status: 'loading' | 'ready' | 'error';
    hydrate: () => Promise<void>;
    save: (draft: GoalDraft, id?: string) => Promise<void>;
    remove: (id: string) => Promise<void>;
    transfer: (id: string, type: Entry['type'], amount: number) => Promise<void>;
}

function uniqueId(records: { id: string }[]) {
    const base = Date.now().toString(36);
    let id = base;
    let suffix = 0;
    while (records.some(record => record.id === id)) id = base + '-' + ++suffix;
    return id;
}

export const useGoalStore = create<GoalState>((set, get) => {
    let hydration: Promise<void> | undefined;
    let writes = Promise.resolve();

    function commit(update: (goals: Goal[]) => Goal[]) {
        const operation = track(() => writes.then(async () => {
            if (get().status !== 'ready') throw new Error('Las metas aún no están disponibles.');
            const goals = update(get().goals);
            await writeGoals(goals).catch(() => { throw new Error('No se pudo guardar. Inténtalo de nuevo.'); });
            set({ goals });
        }));
        writes = operation.catch(() => {});
        return operation;
    }

    return {
        goals: [],
        status: 'loading',
        hydrate: () => {
            if (get().status === 'ready') return Promise.resolve();
            if (hydration) return hydration;
            set({ status: 'loading' });
            hydration = track(() => readGoals().then(goals => set({ goals, status: 'ready' }))
                .catch(() => set({ status: 'error' })))
                .finally(() => { hydration = undefined; });
            return hydration;
        },
        save: (draft, id) => commit(goals => {
            const old = goals.find(goal => goal.id === id);
            if (id && !old) throw new Error('La meta ya no existe.');
            checkGoal(draft, old ? saved(old) : 0);
            const next = { ...draft, name: draft.name.trim(), id: id ?? uniqueId(goals), entries: old?.entries ?? [] };
            return old ? goals.map(goal => goal === old ? next : goal) : [next, ...goals];
        }),
        remove: id => commit(goals => goals.filter(goal => goal.id !== id)),
        transfer: (id, type, amount) => commit(goals => {
            const goal = goals.find(item => item.id === id);
            if (!goal) throw new Error('La meta ya no existe.');
            const transactions = useTransactionStore.getState();
            if (type === 'deposit' && transactions.status !== 'ready') throw new Error('Saldo no disponible.');
            const entry = { id: uniqueId(goal.entries), type, amount, date: dateKey() };
            const free = summarize(transactions.items, entry.date.slice(0, 7)).balance - reserved(goals);
            checkEntry(goal, entry, free);
            return goals.map(item => item === goal ? { ...goal, entries: [...goal.entries, entry] } : item);
        }),
    };
});

export function useReserved() {
    const hydrate = useGoalStore(state => state.hydrate);
    useEffect(() => { void hydrate(); }, [hydrate]);
    return useGoalStore(state => state.status === 'ready' ? reserved(state.goals) : null);
}
