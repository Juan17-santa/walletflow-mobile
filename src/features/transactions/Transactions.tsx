import { useMemo, useState } from 'react';
import { CalendarDays, ChevronDown } from 'lucide-react-native';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { useColors, themed, radius, spacing } from '@/theme';
import { MonthStepper } from './components/Calendar';
import { Brand, FinanceButton, FinanceModal, FinancePage, FinanceTitle, TransactionStatus, useFinanceStyles } from './components/FinanceUI';
import { TransactionForm, type Editor } from './components/TransactionForm';
import { TransactionRow } from './components/TransactionRow';
import { dateKey, dayLabel, filterTransactions, groupTransactions, monthLabel, type TransactionType } from './model';
import { useTransactionStore } from './store';

const filters = [
    { key: 'all', label: 'Todos' },
    { key: 'income', label: 'Ingresos' },
    { key: 'expense', label: 'Gastos' },
] as const;

export default function Transactions() {
    const historyRevision = useTransactionStore((state) => state.historyRevision);
    return <TransactionHistory key={historyRevision} showAll={historyRevision > 0} />;
}

function TransactionHistory({ showAll }: { showAll: boolean }) {
    const colors = useColors();
    const styles = useStyles();
    const shared = useFinanceStyles();
    const items = useTransactionStore((state) => state.items);
    const ready = useTransactionStore((state) => state.status === 'ready');
    const [month, setMonth] = useState<string | null>(() => showAll ? null : dateKey().slice(0, 7));
    const [draftMonth, setDraftMonth] = useState(() => dateKey().slice(0, 7));
    const [type, setType] = useState<TransactionType | 'all'>('all');
    const [showMonth, setShowMonth] = useState(false);
    const [editor, setEditor] = useState<Editor>(null);

    const sections = useMemo(() => groupTransactions(filterTransactions(items, month, type)), [items, month, type]);
    const empty = items.length === 0 ? 'Aún no tienes movimientos.' : 'No hay movimientos que coincidan con los filtros.';

    function applyMonth(value: string | null) {
        setMonth(value);
        setShowMonth(false);
    }

    return (
        <FinancePage>
            <View style={styles.header}>
                <Brand />
                <View style={shared.row}>
                    <FinanceTitle title="Movimientos" subtitle="Historial de ingresos y gastos" />
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel={`Filtrar por mes, ${month ? monthLabel(month) : 'Todos los meses'}`}
                    onPress={() => { setDraftMonth(month ?? dateKey().slice(0, 7)); setShowMonth(true); }}
                    style={[shared.card, shared.field, shared.row]}>
                    <CalendarDays color={colors.text} size={20} />
                    <Text style={styles.month}>{month ? monthLabel(month) : 'Todos los meses'}</Text>
                    <ChevronDown color={colors.text} size={18} />
                </Pressable>
                <View style={[shared.card, styles.filters]}>
                    {filters.map((option) => (
                        <Pressable key={option.key} accessibilityRole="button" accessibilityState={{ selected: type === option.key }}
                            onPress={() => setType(option.key)} style={[styles.filter, type === option.key && styles.active]}>
                            <Text style={[styles.filterText, type === option.key && styles.activeText]}>{option.label}</Text>
                        </Pressable>
                    ))}
                </View>
            </View>
            <SectionList
                sections={sections}
                keyExtractor={(item) => item.id}
                stickySectionHeadersEnabled={false}
                contentContainerStyle={styles.list}
                renderSectionHeader={({ section }) => (
                    <Text accessibilityRole="header" style={styles.date}>{dayLabel(section.key)}</Text>
                )}
                renderItem={({ item, index, section }) => (
                    <TransactionRow item={item} first={index === 0} last={index === section.data.length - 1} onPress={() => setEditor(item)} />
                )}
                ListEmptyComponent={<TransactionStatus empty={empty} />}
            />
            <View style={styles.footer}>
                <FinanceButton label="Nuevo movimiento" add disabled={!ready} onPress={() => setEditor('new')} />
            </View>
            {showMonth && (
                <FinanceModal onClose={() => setShowMonth(false)}>
                    <Text accessibilityRole="header" style={shared.heading}>Filtrar por mes</Text>
                    <MonthStepper month={draftMonth} onChange={setDraftMonth} />
                    <FinanceButton label="Aplicar mes" onPress={() => applyMonth(draftMonth)} />
                    <FinanceButton label="Todos los meses" variant="secondary" onPress={() => applyMonth(null)} />
                    <FinanceButton label="Cancelar" variant="secondary" onPress={() => setShowMonth(false)} />
                </FinanceModal>
            )}
            <TransactionForm item={editor} onClose={() => setEditor(null)} />
        </FinancePage>
    );
}

const useStyles = themed(colors => StyleSheet.create({
    header: { paddingTop: spacing.md, paddingBottom: spacing.xs, gap: spacing.sm },
    month: { flex: 1, color: colors.text, fontSize: 16, fontWeight: '700' },
    filters: { flexDirection: 'row' },
    filter: { flex: 1, minHeight: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', padding: spacing.xs },
    active: { backgroundColor: colors.primary },
    filterText: { color: colors.textSecondary, fontSize: 14, fontWeight: '700' },
    activeText: { color: colors.background },
    date: { color: colors.text, fontSize: 17, fontWeight: '800', marginTop: spacing.sm, marginBottom: spacing.sm },
    list: { paddingBottom: spacing.sm, gap: 0 },
    footer: { paddingVertical: spacing.sm },
}));
