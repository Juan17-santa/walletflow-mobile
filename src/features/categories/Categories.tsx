import { useState } from 'react';
import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { FlatList, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { radius, spacing, themed, tint, useColors } from '@/theme';
import { usePreferences } from '../settings/preferences';
import { categories, categoryIds, type CategoryId } from '../transactions/categories';
import { FinancePage, useFinanceStyles } from '../transactions/components/FinanceUI';

const groups = { income: 'Ingresos', expense: 'Gastos' } as const;
const types = Object.keys(groups) as (keyof typeof groups)[];

export default function Categories() {
    const colors = useColors();
    const styles = useStyles();
    const ui = useFinanceStyles();
    const active = usePreferences(state => state.active);
    const setCategory = usePreferences(state => state.setCategory);
    const [type, setType] = useState<keyof typeof groups>('expense');
    const [error, setError] = useState('');
    const ids = categoryIds.filter(id => categories[id].type === type);
    const count = active.filter(id => categories[id].type === type).length;

    async function change(id: CategoryId, enabled: boolean) {
        setError('');
        try {
            await setCategory(id, enabled);
        } catch {
            setError('No se pudo guardar. Conserva al menos una categoría de cada tipo.');
        }
    }

    return (
        <FinancePage>
            <View style={styles.header}>
                <View style={ui.row}>
                    <Pressable accessibilityRole="button" accessibilityLabel="Volver a Ajustes" style={styles.back}
                        onPress={() => router.canGoBack() ? router.back() : router.replace('/settings')}>
                        <ChevronLeft color={colors.text} size={25} />
                    </Pressable>
                    <Text accessibilityRole="header" style={[ui.heading, styles.name]}>Gestionar categorías</Text>
                </View>
                <Text style={ui.muted}>Desactivar una categoría la oculta en nuevos movimientos. Tu historial se conserva.</Text>
                <View style={[ui.card, ui.row, styles.tabs]}>
                    {types.map(key => (
                        <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: type === key }}
                            style={[styles.tab, type === key && styles.active]} onPress={() => { setType(key); setError(''); }}>
                            <Text style={[ui.text, type === key && styles.selected]}>{groups[key]}</Text>
                        </Pressable>
                    ))}
                </View>
                <Text style={ui.muted}>{count} de {ids.length} activas · Mínimo una por tipo</Text>
                {!!error && <Text accessibilityRole="alert" style={ui.error}>{error}</Text>}
            </View>
            <FlatList data={ids} keyExtractor={id => id} contentContainerStyle={styles.list}
                renderItem={({ item }) => {
                    const { label, color, icon: Icon } = categories[item];
                    const enabled = active.includes(item);
                    return (
                        <View style={[ui.card, ui.row, styles.row]}>
                            <Icon color={tint(color, colors)} size={21} />
                            <Text style={[ui.text, styles.name]}>{label}</Text>
                            <Switch accessibilityLabel={label} value={enabled} disabled={enabled && count === 1}
                                trackColor={{ false: colors.border, true: colors.primary }}
                                onValueChange={value => void change(item, value)} />
                        </View>
                    );
                }} />
        </FinancePage>
    );
}

const useStyles = themed(colors => StyleSheet.create({
    header: { paddingVertical: spacing.md, gap: 12 },
    back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    name: { flex: 1, minWidth: 0 },
    tabs: { padding: spacing.xs },
    tab: { flex: 1, minHeight: 44, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
    active: { backgroundColor: colors.primary },
    selected: { color: colors.background, fontWeight: '700' },
    list: { gap: spacing.sm, paddingBottom: spacing.lg },
    row: { minHeight: 56, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, gap: 12 },
}));
