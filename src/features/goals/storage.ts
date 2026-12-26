import AsyncStorage from '@react-native-async-storage/async-storage';
import { checkGoal, saved, type Goal } from './model';

const KEY = '@walletflow/goals';

export async function readGoals(): Promise<Goal[]> {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw === null) return [];
    const goals: Goal[] = JSON.parse(raw);
    if (!Array.isArray(goals)) throw new Error('Formato de metas inválido.');
    for (const goal of goals) {
        const total = saved(goal);
        checkGoal(goal, total);
        if (!goal.id || total < 0 || !Number.isSafeInteger(total) || goal.entries.some(entry =>
            !entry.id || !Number.isSafeInteger(entry.amount) || entry.amount <= 0 ||
            !['deposit', 'withdraw'].includes(entry.type))) throw new Error('Historial inválido.');
    }
    return goals;
}

export function writeGoals(goals: Goal[]) {
    return AsyncStorage.setItem(KEY, JSON.stringify(goals));
}
