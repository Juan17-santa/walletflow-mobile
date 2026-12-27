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

export class RecoveryError extends Error {}

async function snapshot() {
    const values = new Map(await AsyncStorage.multiGet(keys));
    if (keys.some(key => values.get(key) === undefined)) {
        throw new Error('No se pudo verificar el almacenamiento.');
    }
    return values;
}

export function resetApplication() {
    return exclusiveReset(async () => {
        const before = await snapshot();
        try {
            await AsyncStorage.multiRemove(keys);
            const remaining = await snapshot();
            if (keys.some(key => remaining.get(key) !== null)) throw new Error('Restablecimiento incompleto.');
        } catch (error) {
            try {
                const records: [string, string][] = [];
                for (const key of keys) {
                    const value = before.get(key);
                    if (typeof value === 'string') records.push([key, value]);
                }
                if (records.length) await AsyncStorage.multiSet(records);
                const restored = await snapshot();
                if (keys.some(key => restored.get(key) !== before.get(key))) {
                    throw new Error('Restauración incompleta.');
                }
            } catch {
                throw new RecoveryError('No se pudo verificar la restauración. Puede faltar información. Evita guardar cambios hasta revisar tus datos.');
            }
            throw error;
        }
        useUserStore.setState(useUserStore.getInitialState(), true);
        useTransactionStore.setState(useTransactionStore.getInitialState(), true);
        useGoalStore.setState(useGoalStore.getInitialState(), true);
        usePreferences.setState({ ...usePreferences.getInitialState(), status: 'ready' }, true);
    });
}
