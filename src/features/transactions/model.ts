import { categories, type CategoryId } from './categories';

export type TransactionType = 'income' | 'expense';

export interface TransactionDraft {
    type: TransactionType;
    amount: number;
    category: CategoryId;
    description: string;
    date: string;
}

export interface Transaction extends TransactionDraft {
    id: string;
    createdAt: string;
    updatedAt: string;
}

const pesos = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
    useGrouping: 'always',
});
const monthFormat = new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric' });
const dayFormat = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });

export function formatCOP(amount: number) {
    return pesos.format(amount);
}

export function dateKey(date = new Date()) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${String(date.getFullYear()).padStart(4, '0')}-${month}-${day}`;
}

export function localDate(key: string) {
    return new Date(`${key}T12:00:00`);
}

export function monthLabel(month: string) {
    const label = monthFormat.format(localDate(`${month}-01`));
    return label.charAt(0).toUpperCase() + label.slice(1);
}

export function dayLabel(date: string) {
    const label = dayFormat.format(localDate(date));
    return date === dateKey() ? `Hoy, ${label}` : label;
}

export function parseAmount(input: string) {
    const clean = input.trim();
    if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(clean)) return NaN;
    return Number(clean.replaceAll('.', ''));
}

export function validateTransaction(draft: TransactionDraft) {
    if (!Number.isSafeInteger(draft.amount) || draft.amount <= 0) {
        return 'Ingresa un monto entero en COP mayor que cero.';
    }
    if (!Object.hasOwn(categories, draft.category) || categories[draft.category].type !== draft.type) {
        return 'Selecciona una categoría para este tipo de movimiento.';
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date) || dateKey(localDate(draft.date)) !== draft.date) {
        return 'Selecciona una fecha válida.';
    }
    return null;
}

export function sortTransactions(items: Transaction[]) {
    return [...items].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
}

export function summarize(items: Transaction[], month: string) {
    let balance = 0;
    let income = 0;
    let expenses = 0;

    for (const item of items) {
        const isIncome = item.type === 'income';
        balance += isIncome ? item.amount : -item.amount;
        if (item.date.slice(0, 7) === month) {
            if (isIncome) income += item.amount;
            else expenses += item.amount;
        }
    }

    return { balance, income, expenses };
}

export function filterTransactions(
    items: Transaction[],
    month: string | null,
    type: TransactionType | 'all',
) {
    return items.filter((item) =>
        (!month || item.date.slice(0, 7) === month) &&
        (type === 'all' || type === item.type),
    );
}

export function groupTransactions(items: Transaction[]) {
    const groups = new Map<string, Transaction[]>();
    for (const item of items) {
        const group = groups.get(item.date);
        if (group) group.push(item);
        else groups.set(item.date, [item]);
    }
    return Array.from(groups, ([key, data]) => ({ key, data }));
}
