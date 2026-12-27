import { categories, type CategoryId } from '../transactions/categories';
import { localDate, type Transaction } from '../transactions/model';

export const periods = { month: 'Mes', year: 'Año', all: 'Historial' };
export type Period = keyof typeof periods;

export interface Bucket {
    label: string;
    income: number;
    expense: number;
}

const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export function statistics(items: Transaction[], period: Period, month: string) {
    const year = month.slice(0, 4);
    const prefix = period === 'month' ? month : period === 'year' ? year : '';
    const buckets = new Map<number, Bucket>();
    const spending = new Map<CategoryId, number>();
    let income = 0;
    let expense = 0;
    let offset = 0;

    function addBucket(key: number, label: string) {
        const bucket = { label, income: 0, expense: 0 };
        buckets.set(key, bucket);
        return bucket;
    }

    if (period === 'month') {
        const first = localDate(month + '-01');
        // Semanas de lunes a domingo, limitadas a los días del mes.
        offset = (first.getDay() + 6) % 7;
        first.setMonth(first.getMonth() + 1, 0);
        const days = first.getDate();
        for (let start = 1 - offset, i = 0; start <= days; start += 7, i++) {
            const from = Math.max(start, 1);
            const to = Math.min(start + 6, days);
            addBucket(i, from === to ? 'Día ' + from : from + '–' + to);
        }
    } else if (period === 'year') {
        months.forEach((label, index) => addBucket(index + 1, label));
    }

    for (const item of items) {
        if (!item.date.startsWith(prefix)) continue;
        const key = period === 'month' ? Math.floor((Number(item.date.slice(8)) - 1 + offset) / 7)
            : period === 'year' ? Number(item.date.slice(5, 7)) : Number(item.date.slice(0, 4));
        const bucket = buckets.get(key) ?? addBucket(key, String(key));
        bucket[item.type] += item.amount;
        if (item.type === 'income') income += item.amount;
        else {
            expense += item.amount;
            spending.set(item.category, (spending.get(item.category) ?? 0) + item.amount);
        }
    }

    const series = Array.from(buckets).sort(([a], [b]) => a - b).map(([, bucket]) => bucket);
    const breakdown = Array.from(spending, ([id, amount]) => ({
        id, amount, label: categories[id].label, color: categories[id].color,
        share: expense > 0 ? amount / expense : 0,
    })).sort((a, b) => b.amount - a.amount);

    return { income, expense, balance: income - expense, series, breakdown };
}

export type Report = ReturnType<typeof statistics>;
