import { useState } from 'react';
import { router } from 'expo-router';
import { ChevronRight, LayoutGrid, Moon, Pencil, TriangleAlert } from 'lucide-react-native';
import { Keyboard, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { radius, spacing, themed, useColors } from '@/theme';
import { useUserStore } from '../profile/store';
import { FinanceButton, FinancePage, useFinanceStyles } from '../transactions/components/FinanceUI';
import { usePreferences } from './preferences';
import { ResetModal } from './ResetModal';

export default function Settings() {
    const colors = useColors();
    const styles = useStyles();
    const ui = useFinanceStyles();
    const name = useUserStore(state => state.name);
    const saveName = useUserStore(state => state.saveName);
    const mode = usePreferences(state => state.mode);
    const setMode = usePreferences(state => state.setMode);
    const [draft, setDraft] = useState<string | null>(null);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const [confirming, setConfirming] = useState(false);

    async function update(action: () => Promise<void>) {
        if (pending) return;
        setPending(true);
        setError('');
        try {
            await action();
        } catch {
            setError('No se pudo guardar el cambio. Inténtalo de nuevo.');
        } finally {
            setPending(false);
        }
    }

    function save() {
        if (!draft?.trim()) return;
        Keyboard.dismiss();
        void update(async () => {
            await saveName(draft);
            setDraft(null);
        });
    }

    return (
        <FinancePage>
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                <Text accessibilityRole="header" style={ui.title}>Ajustes</Text>
                <View style={[ui.card, ui.notice]}>
                    <Text style={ui.heading}>Perfil</Text>
                    <Text style={ui.muted}>Tu nombre</Text>
                    <View style={ui.row}>
                        <TextInput key={draft === null ? 'locked' : 'editing'} accessibilityLabel="Tu nombre"
                            value={draft ?? name ?? ''} editable={draft !== null && !pending} autoFocus={draft !== null}
                            onChangeText={setDraft} onSubmitEditing={save} returnKeyType="done" autoCapitalize="words"
                            style={[ui.field, styles.input]} />
                        {draft === null && (
                            <Pressable accessibilityRole="button" accessibilityLabel="Editar nombre" disabled={pending}
                                style={styles.pencil} onPress={() => { setDraft(name ?? ''); setError(''); }}>
                                <Pencil size={20} color={colors.primary} />
                            </Pressable>
                        )}
                    </View>
                    {draft !== null && (
                        <View style={ui.row}>
                            <View style={styles.flex}>
                                <FinanceButton label="Guardar" onPress={save} disabled={pending || !draft.trim()} />
                            </View>
                            <View style={styles.flex}>
                                <FinanceButton label="Cancelar" variant="secondary" disabled={pending}
                                    onPress={() => { setDraft(null); setError(''); }} />
                            </View>
                        </View>
                    )}
                </View>
                <View style={[ui.card, ui.notice]}>
                    <Text style={ui.heading}>Personalización</Text>
                    <View style={[ui.row, styles.row]}>
                        <Moon size={21} color={colors.primary} />
                        <Text style={[ui.text, styles.flex]}>Modo oscuro</Text>
                        <Switch accessibilityLabel="Modo oscuro" value={mode === 'dark'} disabled={pending}
                            trackColor={{ false: colors.border, true: colors.primary }}
                            onValueChange={dark => {
                                setError('');
                                void setMode(dark ? 'dark' : 'light').catch(() => {
                                    setError('No se pudo guardar el cambio. Inténtalo de nuevo.');
                                });
                            }} />
                    </View>
                    <Pressable accessibilityRole="button" style={[ui.row, styles.row, styles.divider]}
                        onPress={() => router.push('/categories')}>
                        <LayoutGrid color={colors.primary} size={21} />
                        <Text style={[ui.text, styles.flex]}>Gestionar categorías</Text>
                        <ChevronRight color={colors.textSecondary} size={20} />
                    </Pressable>
                </View>
                {!!error && <Text accessibilityRole="alert" style={ui.error}>{error}</Text>}
                <View style={[ui.card, ui.notice, styles.danger]}>
                    <Text style={[ui.heading, ui.error]}>Zona de peligro</Text>
                    <Text style={ui.muted}>Borra los datos de WalletFlow en este dispositivo.</Text>
                    <Pressable accessibilityRole="button" disabled={pending} style={[ui.button, styles.reset]}
                        onPress={() => { Keyboard.dismiss(); setConfirming(true); }}>
                        <TriangleAlert color={colors.white} size={20} />
                        <Text style={[ui.buttonLabel, styles.resetText]}>Restablecer aplicación</Text>
                    </Pressable>
                </View>
            </ScrollView>
            {confirming && <ResetModal onClose={() => setConfirming(false)} />}
        </FinancePage>
    );
}

const useStyles = themed(colors => StyleSheet.create({
    content: { paddingVertical: spacing.md, gap: spacing.md },
    input: { flex: 1, minWidth: 0, borderRadius: radius.md, backgroundColor: colors.surfaceLight },
    pencil: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceLight, borderRadius: radius.md },
    flex: { flex: 1, minWidth: 0 },
    row: { minHeight: 48, gap: 12 },
    divider: { borderTopColor: colors.border, borderTopWidth: 1 },
    danger: { borderColor: colors.error },
    reset: { backgroundColor: colors.danger },
    resetText: { color: colors.white, flexShrink: 1, textAlign: 'center' },
}));
