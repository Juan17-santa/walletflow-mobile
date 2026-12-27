import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useColors, themed, radius, spacing } from '@/theme';
import { MonthStepper } from '../transactions/components/Calendar';
import { amountTextProps, Brand, FinancePage, FinanceTitle, TransactionStatus, useFinanceStyles } from '../transactions/components/FinanceUI';
import { dateKey, formatCOP } from '../transactions/model';
import { useTransactionStore } from '../transactions/store';
import { Comparison, Expenses } from './components/Charts';
import { periods, statistics, type Period } from './model';

export default function Statistics() {
    const colors = useColors();
    const styles = useStyles();
    const ui = useFinanceStyles();
    const items = useTransactionStore(state => state.items);
    const ready = useTransactionStore(state => state.status === 'ready');
    const [period, setPeriod] = useState<Period>('month');
    const [month, setMonth] = useState(() => dateKey().slice(0, 7));
    const year = Number(month.slice(0, 4));
    const report = useMemo(() => statistics(items, period, month), [items, period, month]);
    const { income, expense, balance } = report;

    function changeYear(delta: number) {
        const next = year + delta;
        if (next >= 1 && next <= 9999) setMonth(String(next).padStart(4, '0') + month.slice(4));
    }

    return (
        <FinancePage>
            <ScrollView contentContainerStyle={styles.content}>
                <Brand />
                <View style={ui.row}>
                    <FinanceTitle title="Estadísticas" subtitle="Ingresos y gastos del período" />
                </View>
                <View style={[ui.card, styles.selector]}>
                    {(Object.keys(periods) as Period[]).map(key => (
                        <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: period === key }}
                            onPress={() => setPeriod(key)} style={[styles.option, key === period && styles.active]}>
                            <Text style={[styles.optionText, key === period && styles.activeText]}>{periods[key]}</Text>
                        </Pressable>
                    ))}
                </View>
                {period === 'month' && <MonthStepper month={month} onChange={setMonth} />}
                {period === 'year' && (
                    <View style={ui.row}>
                        <Pressable accessibilityRole="button" accessibilityLabel="Año anterior" style={styles.arrow} onPress={() => changeYear(-1)}>
                            <ChevronLeft color={colors.text} size={22} />
                        </Pressable>
                        <Text accessibilityLiveRegion="polite" style={[ui.heading, styles.year]}>{year}</Text>
                        <Pressable accessibilityRole="button" accessibilityLabel="Año siguiente" style={styles.arrow} onPress={() => changeYear(1)}>
                            <ChevronRight color={colors.text} size={22} />
                        </Pressable>
                    </View>
                )}
                {ready ? (
                    <>
                        <View style={[ui.card, ui.notice, styles.summary]}>
                            <Text style={ui.text}>Balance del período</Text>
                            <Text {...amountTextProps} style={[ui.title, balance > 0 && styles.positive, balance < 0 && ui.error]}>
                                {formatCOP(balance)}
                            </Text>
                            <View style={[ui.row, styles.split]}>
                                <Figure label="Ingresos" value={formatCOP(income)} color={colors.success} />
                                <Figure label="Gastos" value={formatCOP(expense)} color={colors.error} />
                            </View>
                        </View>
                        <Comparison period={period} series={report.series} />
                        <Expenses breakdown={report.breakdown} expense={expense} />
                    </>
                ) : <TransactionStatus empty="" />}
            </ScrollView>
        </FinancePage>
    );
}

function Figure({ label, value, color }: { label: string; value: string; color?: string }) {
    const colors = useColors();
    const styles = useStyles();
    const ui = useFinanceStyles();
    return (
        <View style={styles.figure}>
            <Text style={ui.muted}>{label}</Text>
            <Text {...amountTextProps} style={[styles.number, { color: color ?? colors.text }]}>{value}</Text>
        </View>
    );
}

const useStyles = themed(colors => StyleSheet.create({
    content: { gap: 12, paddingVertical: spacing.md },
    selector: { flexDirection: 'row', padding: spacing.xs },
    option: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 44, borderRadius: radius.sm },
    optionText: { color: colors.text, fontWeight: '600' },
    active: { backgroundColor: colors.primary },
    activeText: { color: colors.background, fontWeight: '800' },
    arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    year: { flex: 1, textAlign: 'center' },
    summary: { backgroundColor: colors.surfaceLight, borderRadius: radius.lg },
    positive: { color: colors.success },
    split: { borderTopColor: colors.border, borderTopWidth: 1, paddingTop: spacing.sm, alignItems: 'flex-start' },
    figure: { flex: 1, minWidth: 0, gap: spacing.xs },
    number: { fontWeight: '800', fontSize: 18 },
}));
