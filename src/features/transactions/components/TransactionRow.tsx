import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors, themed, tint, radius, spacing } from '@/theme';
import { categories } from '../categories';
import { dayLabel, formatCOP, type Transaction } from '../model';
import { amountTextProps, useFinanceStyles } from './FinanceUI';

export function TransactionRow({ item, first, last, showDate, onPress }: {
    item: Transaction;
    showDate?: boolean;
    first: boolean;
    last: boolean;
    onPress: () => void;
}) {
    const colors = useColors();
    const styles = useStyles();
    const shared = useFinanceStyles();
    const category = categories[item.category];
    const Icon = category.icon;
    const amount = `${item.type === 'income' ? '+' : '−'}${formatCOP(item.amount)}`;

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Editar ${item.description || category.label}, ${amount}${showDate ? ', ' + dayLabel(item.date) : ''}`}
            onPress={onPress}
            style={({ pressed }) => [
                shared.row, styles.row, first && styles.first, last && styles.last,
                pressed && shared.dimmed,
            ]}
        >
            <View style={[styles.icon, { backgroundColor: `${category.color}28` }]}>
                <Icon size={21} color={tint(category.color, colors)} />
            </View>
            <View style={styles.details}>
                <Text numberOfLines={1} style={styles.label}>{item.description || category.label}</Text>
                {item.description !== '' && <Text numberOfLines={1} style={shared.muted}>{category.label}</Text>}
                {showDate && <Text style={styles.date}>{item.date.split('-').reverse().join('/')}</Text>}
            </View>
            <Text {...amountTextProps} style={[styles.amount, item.type === 'expense' && shared.error]}>{amount}</Text>
        </Pressable>
    );
}

const useStyles = themed(colors => StyleSheet.create({
    row: { minHeight: 61, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderTopWidth: 0, paddingHorizontal: spacing.sm, paddingVertical: spacing.sm },
    first: { borderTopWidth: 1, borderTopLeftRadius: radius.md, borderTopRightRadius: radius.md },
    last: { borderBottomLeftRadius: radius.md, borderBottomRightRadius: radius.md },
    icon: { width: 38, height: 38, borderRadius: radius.sm, justifyContent: 'center', alignItems: 'center' },
    details: { flex: 1, minWidth: 0 },
    date: { color: colors.textSecondary, fontSize: 13 },
    label: { color: colors.text, fontSize: 16, fontWeight: '600' },
    amount: { color: colors.text, fontSize: 15, fontWeight: '700', maxWidth: '49%', textAlign: 'right' },
}));
