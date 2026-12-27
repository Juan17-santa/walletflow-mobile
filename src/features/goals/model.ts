import { dark as colors } from '@/theme';
import { dateKey, localDate } from '../transactions/model';

export const palette = {
    Verde: colors.primary, Azul: '#79CAFF', Violeta: '#BCA6FF',
    Rosa: '#FF99C8', Amarillo: colors.warning, Coral: '#FF907F',
};

export interface GoalDraft {
    name: string;
    target: number;
    deadline: string | null;
    color: keyof typeof palette;
}

export interface Entry {
    id: string;
    type: 'deposit' | 'withdraw';
    amount: number;
    date: string;
}

export interface Goal extends GoalDraft {
    id: string;
    entries: Entry[];
}

export function saved(goal: Goal) {
    return goal.entries.reduce((sum, entry) => sum + (entry.type === 'deposit' ? entry.amount : -entry.amount), 0);
}

export function reserved(goals: Goal[]) {
    return goals.reduce((sum, goal) => sum + saved(goal), 0);
}

function checkAmount(amount: number) {
    if (!Number.isSafeInteger(amount) || amount <= 0) {
        throw new Error('Ingresa un monto entero en COP mayor que cero.');
    }
}

export function checkGoal(draft: GoalDraft, current: number) {
    if (!draft.name.trim()) throw new Error('Escribe un nombre para la meta.');
    checkAmount(draft.target);
    if (draft.target < current) throw new Error('El objetivo no puede ser inferior a lo ahorrado.');
    if (!Object.hasOwn(palette, draft.color)) throw new Error('Selecciona un color.');
    if (draft.deadline !== null && (!/^\d{4}-\d{2}-\d{2}$/.test(draft.deadline) ||
        dateKey(localDate(draft.deadline)) !== draft.deadline)) throw new Error('Fecha límite inválida.');
}

export function checkEntry(goal: Goal, entry: Entry, free: number) {
    checkAmount(entry.amount);
    const current = saved(goal);
    if (entry.type === 'withdraw') {
        if (entry.amount > current) throw new Error('El retiro supera lo ahorrado.');
    } else {
        if (entry.amount > free) throw new Error('Saldo libre insuficiente.');
        if (entry.amount > goal.target - current) throw new Error('El aporte supera lo que falta para completar la meta.');
    }
}
