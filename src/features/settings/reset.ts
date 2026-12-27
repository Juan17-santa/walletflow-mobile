import AsyncStorage from '@react-native-async-storage/async-storage';
import { GOALS_KEY } from '../goals/storage';
import { useGoalStore } from '../goals/store';
import { NAME_KEY } from '../profile/storage';
import { useUserStore } from '../profile/store';
import { TRANSACTIONS_KEY } from '../transactions/storage';
import { useTransactionStore } from '../transactions/store';
import { exclusiveReset } from './operations';
import { PREFERENCES_KEY, usePreferences } from './preferences';

const keys = [NAME_KEY, TRANSACTIONS_KEY, GOALS_KEY, PREFERENCES_KEY];

export function resetApplication() {
    return exclusiveReset(async () => {
        const before = await AsyncStorage.multiGet(keys);
        try {
            await AsyncStorage.multiRemove(keys);
            const remaining = await AsyncStorage.multiGet(keys);
            if (remaining.some(([, value]) => value !== null)) throw new Error('Restablecimiento incompleto.');
        } catch (error) {
            // Algunas plataformas pueden eliminar solo parte del lote.
            const records: [string, string][] = [];
            for (const [key, value] of before) {
                if (value !== null) records.push([key, value]);
            }
            if (records.length) await AsyncStorage.multiSet(records);
            throw error;
        }
        useUserStore.setState(useUserStore.getInitialState(), true);
        useTransactionStore.setState(useTransactionStore.getInitialState(), true);
        useGoalStore.setState(useGoalStore.getInitialState(), true);
        usePreferences.setState({ ...usePreferences.getInitialState(), status: 'ready' }, true);
    });
}
