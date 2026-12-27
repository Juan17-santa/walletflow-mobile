import { useRef, useState } from 'react';
import { CircleCheck, X } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useColors, themed, tint, radius, spacing } from '@/theme';
import { AmountInput } from '../../transactions/components/AmountInput';
import { Calendar } from '../../transactions/components/Calendar';
import { FinanceButton, FinanceModal, useFinanceStyles } from '../../transactions/components/FinanceUI';
import { dateKey, dayLabel, formatCOP, parseAmount } from '../../transactions/model';
import { palette, saved, type Goal, type GoalDraft } from '../model';
import { useGoalStore } from '../store';

const titles = {
    details: 'Detalle de meta', edit: 'Editar meta', deposit: 'Registrar aporte',
    withdraw: 'Registrar retiro', remove: 'Eliminar meta', history: 'Historial',
};

export function GoalModal({ goal, free, onClose }: {
    goal?: Goal;
    free: number | null;
    onClose: () => void;
}) {
    const colors = useColors();
    const styles = useStyles();
    const ui = useFinanceStyles();
    const [mode, setMode] = useState<keyof typeof titles>(goal ? 'details' : 'edit');
    const [name, setName] = useState(goal?.name ?? '');
    const [target, setTarget] = useState(goal ? String(goal.target) : '');
    const [color, setColor] = useState<GoalDraft['color']>(goal?.color ?? 'Verde');
    const [deadline, setDeadline] = useState(goal?.deadline ?? null);
    const [month, setMonth] = useState((deadline ?? dateKey()).slice(0, 7));
    const [calendar, setCalendar] = useState(false);
    const [amount, setAmount] = useState('');
    const [busy, setBusy] = useState(false);
    const pending = useRef(false);
    const [error, setError] = useState('');
    const current = goal ? saved(goal) : 0;
    const canDeposit = goal && free !== null && free > 0 && current < goal.target;
    const close = () => { if (!pending.current) onClose(); };

    async function submit() {
        if (pending.current) return;
        pending.current = true;
        setBusy(true);
        setError('');
        const store = useGoalStore.getState();
        try {
            if (mode === 'edit') {
                await store.save({ name, target: parseAmount(target), deadline, color }, goal?.id);
            } else if (goal && mode === 'remove') {
                await store.remove(goal.id);
            } else if (goal && (mode === 'deposit' || mode === 'withdraw')) {
                await store.transfer(goal.id, mode, parseAmount(amount));
            }
            onClose();
        } catch (issue) {
            setError(issue instanceof Error ? issue.message : 'No se pudo guardar.');
        } finally {
            pending.current = false;
            setBusy(false);
        }
    }

    return (
        <FinanceModal onClose={close}>
            <View style={ui.row}>
                <Text style={[ui.heading, styles.flex]}>{goal ? titles[mode] : 'Nueva meta'}</Text>
                <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={close} style={styles.touch}>
                    <X color={colors.text} size={22} />
                </Pressable>
            </View>
            <ScrollView key={mode} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.fields}>
                {goal && mode !== 'edit' && (
                    <View style={styles.group}>
                        <View style={ui.row}>
                            <CircleCheck color={tint(palette[goal.color], colors)} size={22} />
                            <Text style={[ui.heading, styles.flex]}>{goal.name}</Text>
                        </View>
                        <Text style={ui.text}>{formatCOP(current)} de {formatCOP(goal.target)}</Text>
                    </View>
                )}
                {goal && mode === 'details' && (
                    <>
                        <Text style={ui.muted}>Saldo libre · {free === null ? 'No disponible' : formatCOP(free)}</Text>
                        {current === goal.target ? <Text style={ui.text}>Meta completada. Tu ahorro sigue reservado.</Text>
                            : !canDeposit && <Text style={ui.error}>Necesitas saldo libre para aportar.</Text>}
                        <FinanceButton label="Aportar" disabled={!canDeposit} onPress={() => setMode('deposit')} />
                        <FinanceButton label="Retirar" variant="secondary" disabled={!current} onPress={() => setMode('withdraw')} />
                        <FinanceButton label="Ver historial" variant="secondary" onPress={() => setMode('history')} />
                        <FinanceButton label="Editar meta" variant="secondary" onPress={() => setMode('edit')} />
                        <FinanceButton label="Eliminar meta" variant="danger" onPress={() => setMode('remove')} />
                    </>
                )}
                {mode === 'edit' && (
                    <>
                        <View style={styles.group}>
                            <Text style={ui.text}>Nombre</Text>
                            <TextInput accessibilityLabel="Nombre de la meta" value={name} onChangeText={setName}
                                editable={!busy} placeholder="Nombre de la meta" placeholderTextColor={colors.textSecondary}
                                style={[ui.card, ui.field]} />
                        </View>
                        <View style={styles.group}>
                            <Text style={ui.text}>Monto objetivo en COP</Text>
                            <AmountInput label="Monto objetivo en COP" amount={target} onChange={setTarget} busy={busy} />
                        </View>
                        <View style={styles.group}>
                            <Text style={ui.text}>Color</Text>
                            <View style={styles.palette}>
                                {(Object.keys(palette) as GoalDraft['color'][]).map(key => (
                                    <Pressable key={key} accessibilityRole="radio" accessibilityLabel={key}
                                        accessibilityState={{ checked: key === color }} disabled={busy} onPress={() => setColor(key)}
                                        style={[styles.touch, key === color && styles.selected]}>
                                        <View style={[styles.swatch, { backgroundColor: tint(palette[key], colors) }]}>
                                            {key === color && <CircleCheck color={colors.background} size={20} />}
                                        </View>
                                    </Pressable>
                                ))}
                            </View>
                        </View>
                        <View style={styles.group}>
                            <Text style={ui.text}>Fecha límite (opcional)</Text>
                            <Pressable accessibilityRole="button" accessibilityState={{ expanded: calendar }}
                                disabled={busy} onPress={() => setCalendar(!calendar)} style={[ui.card, ui.field, styles.date]}>
                                <Text style={ui.text}>{deadline ? dayLabel(deadline) : 'Elegir fecha'}</Text>
                            </Pressable>
                            {calendar && <Calendar month={month} selected={deadline ?? ''} onMonthChange={setMonth}
                                onSelect={date => { setDeadline(date); setCalendar(false); }} />}
                            {deadline && <FinanceButton label="Quitar fecha" variant="secondary" disabled={busy}
                                onPress={() => { setDeadline(null); setCalendar(false); }} />}
                        </View>
                    </>
                )}
                {goal && (mode === 'withdraw' || mode === 'deposit') && (
                    <>
                        <Text style={ui.muted}>{mode === 'deposit'
                            ? 'Puedes aportar hasta ' + formatCOP(Math.max(0, Math.min(free ?? 0, goal.target - current)))
                            : 'Puedes retirar hasta ' + formatCOP(current)}</Text>
                        <Text style={ui.text}>Monto en COP</Text>
                        <AmountInput amount={amount} onChange={setAmount} busy={busy} />
                    </>
                )}
                {goal && mode === 'history' && (
                    goal.entries.length === 0 ? <Text style={ui.muted}>Aún no hay aportes ni retiros.</Text>
                        : goal.entries.slice().reverse().map(entry => (
                            <View key={entry.id} style={[ui.card, ui.notice]}>
                                <Text style={ui.muted}>{dayLabel(entry.date)}</Text>
                                <Text style={ui.text}>{entry.type === 'deposit' ? 'Aporte · +' : 'Retiro · −'}{formatCOP(entry.amount)}</Text>
                            </View>
                        ))
                )}
                {mode === 'remove' && <Text style={ui.text}>¿Eliminar la meta y su historial? Se liberarán {formatCOP(current)} sin cambiar tu saldo total. Esta acción no se puede deshacer.</Text>}
                {!!error && <Text accessibilityLiveRegion="polite" style={ui.error}>{error}</Text>}
                {mode !== 'details' && mode !== 'history' && (
                    <FinanceButton label={mode === 'edit' ? 'Guardar meta' : titles[mode]}
                        variant={mode === 'remove' ? 'danger' : 'primary'} disabled={busy || (mode === 'deposit' && !canDeposit)}
                        onPress={() => void submit()} />
                )}
                {goal && mode !== 'details' && <FinanceButton label={mode === 'history' ? 'Volver' : 'Cancelar'}
                    variant="secondary" disabled={busy} onPress={() => {
                        setMode('details');
                        setName(goal.name);
                        setTarget(String(goal.target));
                        setColor(goal.color);
                        setDeadline(goal.deadline);
                        setCalendar(false);
                        setAmount('');
                        setError('');
                    }} />}
            </ScrollView>
        </FinanceModal>
    );
}

const useStyles = themed(colors => StyleSheet.create({
    flex: { flex: 1, minWidth: 0 },
    fields: { gap: 12, paddingBottom: spacing.sm },
    group: { gap: spacing.sm },
    palette: { flexDirection: 'row', flexWrap: 'wrap' },
    touch: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
    selected: { borderWidth: 2, borderColor: colors.text },
    swatch: { width: 30, height: 30, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
    date: { justifyContent: 'center' },
}));
