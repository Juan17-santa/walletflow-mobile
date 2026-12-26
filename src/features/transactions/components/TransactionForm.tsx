import { useRef, useState } from 'react';
import { CalendarDays, ChevronDown, X } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, radius, spacing } from '@/theme';
import { categories, categoryIds, type CategoryId } from '../categories';
import { dateKey, dayLabel, formatCOP, parseAmount, validateTransaction, type Transaction, type TransactionType } from '../model';
import { useTransactionStore } from '../store';
import { Calendar } from './Calendar';
import { FinanceButton, FinanceModal, styles as shared } from './FinanceUI';

export type Editor = 'new' | Transaction | null;

function displayAmount(value: string) {
    if (!/^\d+$/.test(value)) return value;
    return '$ ' + value.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function TransactionForm({ item, onClose }: { item: Editor; onClose: () => void }) {
    if (item === null) return null;
    return <EditorForm key={item === 'new' ? 'new' : item.id} item={item === 'new' ? undefined : item} onClose={onClose} />;
}

function EditorForm({ item, onClose }: { item?: Transaction; onClose: () => void }) {
    const save = useTransactionStore((state) => state.save);
    const remove = useTransactionStore((state) => state.remove);
    const [type, setType] = useState<TransactionType>(item?.type ?? 'expense');
    const [amount, setAmount] = useState(item ? String(item.amount) : '');
    const [category, setCategory] = useState<CategoryId | null>(item?.category ?? null);
    const [description, setDescription] = useState(item?.description ?? '');
    const [date, setDate] = useState(() => item?.date ?? dateKey());
    const [month, setMonth] = useState(date.slice(0, 7));
    const [picker, setPicker] = useState<'category' | 'date' | null>(null);
    const [confirming, setConfirming] = useState(false);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const inFlight = useRef(false);

    async function submit(deleting: boolean) {
        if (inFlight.current) return;
        const draft = category ? { type, amount: parseAmount(amount), category, description, date } : null;
        if (!deleting) {
            const issue = draft ? validateTransaction(draft) : 'Selecciona una categoría.';
            if (issue) {
                setError(issue);
                return;
            }
        }

        inFlight.current = true;
        setBusy(true);
        setError('');
        try {
            if (deleting && item) await remove(item.id);
            else if (draft) await save(draft, item?.id);
            onClose();
        } catch {
            inFlight.current = false;
            setBusy(false);
            setError(deleting ? 'No se pudo eliminar el movimiento. Inténtalo de nuevo.' : 'No se pudo guardar el movimiento. Inténtalo de nuevo.');
        }
    }

    function cancelDelete() {
        setConfirming(false);
        setError('');
    }

    return (
        <FinanceModal onClose={() => {
            if (inFlight.current) return;
            if (confirming) cancelDelete();
            else onClose();
        }}>
            <View style={styles.header}>
                <Text accessibilityRole="header" style={shared.heading}>
                    {confirming ? '¿Eliminar movimiento?' : item ? 'Editar movimiento' : 'Nuevo movimiento'}
                </Text>
                <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" disabled={busy} onPress={confirming ? cancelDelete : onClose} style={styles.close}>
                    <X color={colors.textSecondary} size={22} />
                </Pressable>
            </View>
            {confirming && item ? (
                <>
                    <Text style={shared.muted}>{item.description || categories[item.category].label} · {formatCOP(item.amount)}</Text>
                    {error !== '' && <Text accessibilityRole="alert" style={shared.error}>{error}</Text>}
                    <FinanceButton label="Cancelar" variant="secondary" disabled={busy} onPress={cancelDelete} />
                    <FinanceButton label={busy ? 'Eliminando…' : 'Eliminar'} variant="danger" disabled={busy} onPress={() => void submit(true)} />
                </>
            ) : (
                <>
                    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.fields}>
                        <View style={shared.row}>
                            {(['income', 'expense'] as const).map((option) => (
                                <Pressable
                                    key={option}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: type === option }}
                                    disabled={busy}
                                    style={[shared.card, styles.choice, type === option && {
                                        backgroundColor: option === 'income' ? colors.success : colors.error,
                                    }]}
                                    onPress={() => {
                                        if (option !== type) {
                                            setType(option);
                                            setCategory(null);
                                            setError('');
                                        }
                                    }}
                                >
                                    <Text style={type === option ? styles.selectedText : shared.text}>{option === 'income' ? 'Ingreso' : 'Gasto'}</Text>
                                </Pressable>
                            ))}
                        </View>
                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>Monto en COP</Text>
                            <TextInput accessibilityLabel="Monto en COP" inputMode="numeric" editable={!busy} value={displayAmount(amount)}
                                onChangeText={(value) => {
                                    const clean = value.replace(/^\$\s*/, '').trim();
                                    const previous = displayAmount(amount);
                                    const editingGroups = previous.startsWith('$ ') && value.startsWith('$ ') &&
                                        Math.abs(previous.length - value.length) === 1 &&
                                        clean.split('.').length <= previous.split('.').length;
                                    const valid = /^[\d.]*$/.test(clean) && (editingGroups || !Number.isNaN(parseAmount(clean)));
                                    setAmount(valid ? clean.replaceAll('.', '') : clean);
                                    setError('');
                                }}
                                placeholder="0" placeholderTextColor={colors.textSecondary} style={[shared.card, shared.field]} />
                        </View>
                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>Categoría</Text>
                            <Pressable accessibilityRole="button" accessibilityState={{ expanded: picker === 'category' }}
                                disabled={busy} onPress={() => setPicker(picker === 'category' ? null : 'category')}
                                style={[shared.card, shared.field, styles.picker]}>
                                <Text style={shared.text}>{category ? categories[category].label : 'Seleccionar categoría'}</Text>
                                <ChevronDown size={18} color={colors.textSecondary} />
                            </Pressable>
                            {picker === 'category' && (
                                <View style={styles.options}>
                                    {categoryIds.filter((id) => categories[id].type === type).map((id) => {
                                        const option = categories[id];
                                        const Icon = option.icon;
                                        return (
                                            <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected: category === id }} disabled={busy}
                                                onPress={() => { setCategory(id); setPicker(null); setError(''); }}
                                                style={[shared.row, styles.category, category === id && styles.categorySelected]}>
                                                <Icon size={18} color={option.color} />
                                                <Text style={shared.text}>{option.label}</Text>
                                            </Pressable>
                                        );
                                    })}
                                </View>
                            )}
                        </View>
                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>Descripción opcional</Text>
                            <TextInput accessibilityLabel="Descripción opcional" editable={!busy} value={description} onChangeText={setDescription}
                                placeholder="Ej. Mercado semanal" placeholderTextColor={colors.textSecondary} style={[shared.card, shared.field]} />
                        </View>
                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>Fecha</Text>
                            <Pressable accessibilityRole="button" accessibilityLabel={`Fecha, ${dayLabel(date)}`}
                                accessibilityState={{ expanded: picker === 'date' }} disabled={busy}
                                onPress={() => { setMonth(date.slice(0, 7)); setPicker(picker === 'date' ? null : 'date'); }}
                                style={[shared.card, shared.field, styles.picker]}>
                                <Text style={shared.text}>{dayLabel(date)}</Text>
                                <CalendarDays size={18} color={colors.textSecondary} />
                            </Pressable>
                            {picker === 'date' && (
                                <Calendar month={month} selected={date} onMonthChange={setMonth}
                                    onSelect={(value) => { setDate(value); setPicker(null); setError(''); }} />
                            )}
                        </View>
                    </ScrollView>
                    {error !== '' && <Text accessibilityRole="alert" style={shared.error}>{error}</Text>}
                    <FinanceButton label={busy ? 'Guardando…' : 'Guardar'} disabled={busy} onPress={() => void submit(false)} />
                    {!!item && <FinanceButton label="Eliminar movimiento" variant="danger" disabled={busy}
                        onPress={() => { setError(''); setConfirming(true); }} />}
                </>
            )}
        </FinanceModal>
    );
}

const styles = StyleSheet.create({
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    close: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
    fields: { gap: spacing.md },
    fieldGroup: { gap: spacing.xs },
    label: { color: colors.textSecondary, fontWeight: '600' },
    choice: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceLight },
    selectedText: { color: colors.background, fontWeight: '800' },
    picker: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
    options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
    category: { backgroundColor: colors.surfaceLight, minHeight: 44, borderRadius: radius.sm, paddingHorizontal: spacing.sm },
    categorySelected: { borderColor: colors.primary, borderWidth: 1 },
});
