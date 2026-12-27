import { useMemo, useState } from 'react';
import { CircleCheck, ChevronRight } from 'lucide-react-native';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors, themed, tint, radius, spacing } from '@/theme';
import { amountTextProps, Brand, FinanceButton, FinancePage, FinanceTitle, useFinanceStyles } from '../transactions/components/FinanceUI';
import { dateKey, dayLabel, formatCOP, summarize } from '../transactions/model';
import { useTransactionStore } from '../transactions/store';
import { palette, saved, type Goal } from './model';
import { useGoalStore, useReserved } from './store';
import { GoalModal } from './components/GoalModal';

export default function Goals() {
    const styles = useStyles();
    const ui = useFinanceStyles();
    const goals = useGoalStore(state => state.goals);
    const status = useGoalStore(state => state.status);
    const retry = useGoalStore(state => state.hydrate);
    const reserved = useReserved();
    const items = useTransactionStore(state => state.items);
    const ready = useTransactionStore(state => state.status === 'ready');
    const balance = useMemo(() => summarize(items, dateKey().slice(0, 7)).balance, [items]);
    const free = ready && reserved !== null ? balance - reserved : null;
    const [editor, setEditor] = useState<Goal | 'new' | null>(null);

    return (
        <FinancePage>
            <FlatList
                data={goals}
                keyExtractor={goal => goal.id}
                contentContainerStyle={styles.list}
                ListHeaderComponent={
                    <View style={styles.header}>
                        <Brand />
                        <View style={ui.row}>
                            <FinanceTitle title="Metas" subtitle="Tus objetivos de ahorro" />
                        </View>
                        <View style={[ui.card, ui.notice, styles.total]}>
                            <Text style={ui.text}>Reservado en metas</Text>
                            <Text {...amountTextProps} style={ui.title}>{reserved === null ? '—' : formatCOP(reserved)}</Text>
                            <Text style={[ui.muted, free !== null && free < 0 && ui.error]}>
                                Saldo libre · {free === null ? '—' : formatCOP(free)}
                            </Text>
                        </View>
                    </View>
                }
                ListEmptyComponent={
                    <View style={[ui.card, ui.notice]}>
                        <Text style={ui.muted}>{status === 'loading' ? 'Cargando metas…' : status === 'error'
                            ? 'No se pudieron cargar tus metas.' : 'Aún no tienes metas. Crea una para empezar a ahorrar.'}</Text>
                        {status === 'error' && <FinanceButton label="Reintentar" variant="secondary" onPress={() => void retry()} />}
                    </View>
                }
                renderItem={({ item }) => <GoalCard goal={item} onPress={() => setEditor(item)} />}
            />
            <View style={styles.footer}>
                <FinanceButton label="Nueva meta" add disabled={status !== 'ready'} onPress={() => setEditor('new')} />
            </View>
            {editor && <GoalModal goal={editor === 'new' ? undefined : editor} free={free} onClose={() => setEditor(null)} />}
        </FinancePage>
    );
}

function GoalCard({ goal, onPress }: { goal: Goal; onPress: () => void }) {
    const colors = useColors();
    const styles = useStyles();
    const ui = useFinanceStyles();
    const color = tint(palette[goal.color], colors);
    const amount = saved(goal);
    const complete = amount === goal.target;
    const percent = complete ? 100 : Math.min(99, Math.floor(amount / goal.target * 100));
    return (
        <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [
            ui.card, ui.notice, pressed && ui.dimmed,
        ]}>
            <View style={ui.row}>
                <View style={[styles.icon, { backgroundColor: color + '20' }]}>
                    <CircleCheck color={color} size={24} />
                </View>
                <Text numberOfLines={2} style={[ui.heading, styles.name]}>{goal.name}</Text>
                <ChevronRight color={colors.textSecondary} size={20} />
            </View>
            <View style={ui.row}>
                <Text {...amountTextProps} style={[ui.text, styles.name]}>{formatCOP(amount)} de {formatCOP(goal.target)}</Text>
                <Text style={[styles.percent, { color }]}>{percent}%</Text>
            </View>
            <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: percent }}>
                <View style={[styles.fill, { width: `${amount / goal.target * 100}%`, backgroundColor: color }]} />
            </View>
            {complete && <Text style={[styles.percent, { color }]}>Meta completada</Text>}
            {goal.deadline && <Text style={ui.muted}>Fecha límite · {dayLabel(goal.deadline)}</Text>}
        </Pressable>
    );
}

const useStyles = themed(colors => StyleSheet.create({
    list: { paddingVertical: spacing.md, gap: 12 },
    header: { gap: 12 },
    total: { backgroundColor: colors.surfaceLight, borderRadius: radius.lg },
    icon: { padding: spacing.sm, borderRadius: radius.md },
    name: { flex: 1, minWidth: 0 },
    percent: { fontWeight: '700' },
    track: { height: 8, borderRadius: radius.full, backgroundColor: colors.border },
    fill: { height: '100%', borderRadius: radius.full },
    footer: { paddingVertical: spacing.sm },
}));
