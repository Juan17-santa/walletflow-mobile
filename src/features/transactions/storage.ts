import AsyncStorage from '@react-native-async-storage/async-storage';
import { validateTransaction, type Transaction } from './model';

export const TRANSACTIONS_KEY = '@walletflow/transactions';

export class InvalidHistory extends Error {}

function validTimestamp(value: unknown) {
    if (typeof value !== 'string') return false;
    const date = new Date(value);
    return Number.isFinite(date.getTime()) && date.toISOString() === value;
}

function validRecord(value: unknown): value is Transaction {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const item = value as Partial<Transaction>;
    return typeof item.id === 'string' && item.id.trim().length > 0 &&
        item.id === item.id.trim() && typeof item.description === 'string' &&
        (item.type === 'income' || item.type === 'expense') &&
        typeof item.category === 'string' && typeof item.date === 'string' &&
        typeof item.amount === 'number' && validTimestamp(item.createdAt) && validTimestamp(item.updatedAt) &&
        validateTransaction({ type: item.type, category: item.category, amount: item.amount,
            description: item.description, date: item.date }) === null;
}

export async function readTransactions(): Promise<Transaction[]> {
    // En Android getItem puede confundir una cadena vacía con una clave ausente.
    const [entry] = await AsyncStorage.multiGet([TRANSACTIONS_KEY]);
    if (entry?.[0] !== TRANSACTIONS_KEY || entry[1] === undefined) throw new Error('Lectura incompleta.');
    const value = entry[1];
    if (value === null) return [];
    let records: unknown;
    try {
        records = JSON.parse(value);
    } catch {
        throw new InvalidHistory('No se pudo interpretar el historial.');
    }
    if (!Array.isArray(records)) throw new InvalidHistory('Formato de movimientos inválido.');
    const ids = new Set<string>();
    const result: Transaction[] = [];
    for (const record of records) {
        if (!validRecord(record) || ids.has(record.id)) {
            throw new InvalidHistory(`Movimiento ${result.length + 1} inválido o duplicado.`);
        }
        ids.add(record.id);
        result.push(record);
    }
    return result;
}

export function writeTransactions(records: Transaction[]) {
    return AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(records));
}
