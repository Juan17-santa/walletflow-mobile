import { Briefcase, Bus, Ellipsis, Gift, GraduationCap, HeartPulse, House, Plug, ShoppingBag, Ticket, Utensils, Wallet, Wrench } from 'lucide-react-native';

export const categories = {
    salary: { type: 'income', label: 'Salario', color: '#66E9A8', icon: Wallet },
    freelance: { type: 'income', label: 'Trabajos adicionales', color: '#79CAFF', icon: Briefcase },
    gifts: { type: 'income', label: 'Regalos', color: '#F8A8D0', icon: Gift },
    otherIncome: { type: 'income', label: 'Otros ingresos', color: '#B0E887', icon: Ellipsis },
    food: { type: 'expense', label: 'Alimentación', color: '#FFC483', icon: Utensils },
    transport: { type: 'expense', label: 'Transporte', color: '#81D4FA', icon: Bus },
    housing: { type: 'expense', label: 'Vivienda', color: '#A8C9FF', icon: House },
    utilities: { type: 'expense', label: 'Servicios', color: '#CFB1FF', icon: Plug },
    shopping: { type: 'expense', label: 'Compras', color: '#F8A8D0', icon: ShoppingBag },
    entertainment: { type: 'expense', label: 'Entretenimiento', color: '#FFAB9B', icon: Ticket },
    education: { type: 'expense', label: 'Educación', color: '#99DFB6', icon: GraduationCap },
    health: { type: 'expense', label: 'Salud', color: '#FF9AA8', icon: HeartPulse },
    otherExpense: { type: 'expense', label: 'Otros gastos', color: '#C0CDDF', icon: Wrench },
} as const;

export type CategoryId = keyof typeof categories;
export const categoryIds = Object.keys(categories) as CategoryId[];
