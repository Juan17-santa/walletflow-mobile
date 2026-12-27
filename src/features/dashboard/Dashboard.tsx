import { useCallback, useMemo, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { ArrowDownRight, ArrowUpRight, ChartNoAxesColumnIncreasing, Wallet } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useColors, themed, radius, spacing } from '@/theme';
import { useUserStore } from '../profile/store';
import { useReserved } from '../goals/store';
import { amountTextProps, FinanceButton, FinancePage, TransactionStatus, useFinanceStyles } from '../transactions/components/FinanceUI';
import { TransactionForm, type Editor } from '../transactions/components/TransactionForm';
import { TransactionRow } from '../transactions/components/TransactionRow';
import { dateKey, formatCOP, summarize } from '../transactions/model';
import { useTransactionStore } from '../transactions/store';

export default function Dashboard() {
    const colors = useColors();
    const styles = useStyles();
    const shared = useFinanceStyles();
    const name = useUserStore((state) => state.name);
    const items = useTransactionStore((state) => state.items);
    const ready = useTransactionStore((state) => state.status === 'ready');
    const [month, setMonth] = useState(() => dateKey().slice(0, 7));
    const [editor, setEditor] = useState<Editor>(null);

    useFocusEffect(useCallback(() => {
        setMonth(dateKey().slice(0, 7));
        const profile = useUserStore.getState();
        if (!profile.hydrated) void profile.hydrate().catch(() => {});
    }, []));

    const totals = useMemo(() => summarize(items, month), [items, month]);
    const reserved = useReserved();
    const free = ready && reserved !== null ? totals.balance - reserved : null;
    const recent = items.slice(0, 5);

    return (
        <FinancePage>
            <ScrollView contentContainerStyle={styles.content}>
                <View style={[shared.row, styles.header]}>
                    <ChartNoAxesColumnIncreasing color={colors.primary} size={28} />
                    <View style={styles.identity}>
                        <Text accessibilityRole="header" style={styles.brand}>WalletFlow</Text>
                        <Text numberOfLines={1} style={styles.greeting}>{name ? `¡Hola, ${name}!` : '¡Hola!'}</Text>
                    </View>
                    {!!name && (
                        <Pressable accessibilityRole="button" accessibilityLabel="Abrir ajustes del perfil"
                            onPress={() => router.navigate('/settings')} style={styles.avatar}>
                            <Text style={shared.heading}>{Array.from(name)[0]?.toLocaleUpperCase('es-CO')}</Text>
                        </Pressable>
                    )}
                </View>
                <View style={[shared.card, styles.balance]}>
                    <View style={shared.row}>
                        <View style={styles.balanceDetails}>
                            <Text style={styles.balanceLabel}>Saldo total</Text>
                            <Text {...amountTextProps} style={[styles.balanceAmount,
                                ready && totals.balance > 0 && { color: colors.success },
                                ready && totals.balance < 0 && { color: colors.error },
                            ]}>{ready ? formatCOP(totals.balance) : '—'}</Text>
                            <Text style={shared.muted}>COP</Text>
                        </View>
                        <Wallet size={42} color={colors.primary} />
                    </View>
                    <View style={[shared.row, styles.breakdown]}>
                        <View style={styles.balanceDetails}>
                            <Text style={shared.muted}>En metas</Text>
                            <Text {...amountTextProps} style={styles.figure}>{reserved === null ? '—' : formatCOP(reserved)}</Text>
                        </View>
                        <View style={styles.balanceDetails}>
                            <Text style={shared.muted}>Saldo libre</Text>
                            <Text {...amountTextProps} style={[styles.figure, free !== null && free < 0 && shared.error]}>
                                {free === null ? '—' : formatCOP(free)}
                            </Text>
                        </View>
                    </View>
                </View>
                <View style={styles.summary}>
                    <SummaryCard title="Ingresos del mes" amount={ready ? totals.income : null} />
                    <SummaryCard title="Gastos del mes" amount={ready ? totals.expenses : null} expense />
                </View>
                <FinanceButton label="Registrar movimiento" add disabled={!ready} onPress={() => setEditor('new')} />
                <View style={styles.sectionHeader}>
                    <Text accessibilityRole="header" style={[shared.heading, styles.sectionTitle]}>Movimientos recientes</Text>
                    <Pressable accessibilityRole="link" onPress={() => {
                        useTransactionStore.getState().requestAll();
                        router.navigate('/transactions');
                    }} style={styles.link}>
                        <Text style={styles.linkText}>Ver todos</Text>
                    </Pressable>
                </View>
                {recent.length === 0 ? <TransactionStatus empty="Aún no tienes movimientos. Registra tu primer ingreso o gasto." /> : (
                    <View>
                        {recent.map((item, index) => (
                            <TransactionRow key={item.id} item={item} showDate first={index === 0} last={index === recent.length - 1} onPress={() => setEditor(item)} />
                        ))}
                    </View>
                )}
            </ScrollView>
            <TransactionForm item={editor} onClose={() => setEditor(null)} />
        </FinancePage>
    );
}

function SummaryCard({ title, amount, expense }: { title: string; amount: number | null; expense?: boolean }) {
    const colors = useColors();
    const styles = useStyles();
    const shared = useFinanceStyles();
    const Icon = expense ? ArrowDownRight : ArrowUpRight;
    return (
        <View style={[shared.card, styles.summaryCard]}>
            <Icon size={26} color={expense ? colors.error : colors.primary} />
            <Text style={shared.muted}>{title}</Text>
            <Text {...amountTextProps} style={styles.summaryAmount}>{amount === null ? '—' : formatCOP(amount)}</Text>
        </View>
    );
}

const useStyles = themed(colors => StyleSheet.create({
    content: { paddingVertical: 12, gap: 12 },
    header: { backgroundColor: colors.header, borderRadius: 16, padding: spacing.md, gap: 12, minHeight: 90 },
    identity: { flex: 1, minWidth: 0, gap: spacing.sm },
    brand: { color: colors.text, fontSize: 18, fontWeight: '700' },
    greeting: { color: colors.text, fontSize: 15 },
    avatar: { width: 48, height: 48, borderRadius: radius.full, borderWidth: 1, borderColor: colors.primary, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
    balance: { padding: 20, borderRadius: radius.lg, backgroundColor: colors.surfaceLight, gap: spacing.sm },
    breakdown: { width: '100%', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm },
    figure: { color: colors.text, fontSize: 16, fontWeight: '700' },
    balanceDetails: { flex: 1, minWidth: 0, gap: spacing.xs },
    balanceLabel: { color: colors.text, fontSize: 17, fontWeight: '700' },
    balanceAmount: { color: colors.neutral, fontSize: 36, fontWeight: '800' },
    summary: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.sm },
    summaryCard: { flex: 1, minWidth: 0, padding: spacing.md, gap: spacing.xs },
    summaryAmount: { color: colors.text, fontSize: 21, fontWeight: '800' },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
    sectionTitle: { flex: 1 },
    link: { minHeight: 44, justifyContent: 'center' },
    linkText: { color: colors.primary, fontSize: 15, fontWeight: '700' },
}));
