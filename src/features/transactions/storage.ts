import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Transaction } from './model';

export const TRANSACTIONS_KEY = '@walletflow/transactions';

export async function readTransactions(): Promise<Transaction[]> {
    const value = await AsyncStorage.getItem(TRANSACTIONS_KEY);
    if (value === null) return [];
    const records: unknown = JSON.parse(value);
    if (!Array.isArray(records)) throw new Error('Formato de movimientos inválido.');
    return records;
}

export function writeTransactions(records: Transaction[]) {
    return AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(records));
}
