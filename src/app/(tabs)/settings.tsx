import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUserStore } from '../../features/profile/store';
import { colors, radius, spacing } from '../../theme';

export default function SettingsScreen() {
    const name = useUserStore((state) => state.name);
    const hydrated = useUserStore((state) => state.hydrated);
    const saveName = useUserStore((state) => state.saveName);
    const clearName = useUserStore((state) => state.clearName);
    const [draftName, setDraftName] = useState('');
    const [saved, setSaved] = useState(false);
    const [confirming, setConfirming] = useState(false);
    const [pending, setPending] = useState<'save' | 'delete' | null>(null);
    const [error, setError] = useState<string | null>(null);
    const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const focusVersion = useRef(0);

    useEffect(() => {
        if (hydrated) setDraftName(name ?? '');
    }, [hydrated, name]);

    const clearSavedMessage = useCallback(() => {
        if (savedTimer.current !== null) {
            clearTimeout(savedTimer.current);
            savedTimer.current = null;
        }
        setSaved(false);
    }, []);

    useFocusEffect(useCallback(() => {
        return () => {
            focusVersion.current += 1;
            clearSavedMessage();
            setConfirming(false);
            setError(null);
        };
    }, [clearSavedMessage]));

    const save = async () => {
        if (pending || !draftName.trim()) return;

        const currentFocus = focusVersion.current;
        clearSavedMessage();
        setError(null);
        setPending('save');

        try {
            await saveName(draftName);
            if (focusVersion.current !== currentFocus) return;

            setSaved(true);
            savedTimer.current = setTimeout(() => {
                savedTimer.current = null;
                setSaved(false);
            }, 3000);
        } catch {
            if (focusVersion.current === currentFocus) {
                setError('No se pudo guardar el nombre. Inténtalo de nuevo.');
            }
        } finally {
            setPending(null);
        }
    };

    const closeConfirmation = () => {
        if (pending) return;
        setConfirming(false);
        setError(null);
    };

    const removeName = async () => {
        if (pending) return;

        setError(null);
        setPending('delete');
        try {
            await clearName();
        } catch {
            setError('No se pudo eliminar el nombre. Inténtalo de nuevo.');
            setPending(null);
            return;
        }

        setConfirming(false);
        setPending(null);
        router.replace('/');
    };

    return (
        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
            <Text style={styles.title}>Ajustes</Text>
            <Text style={styles.label}>Tu nombre</Text>
            <TextInput
                accessibilityLabel="Tu nombre"
                value={draftName}
                onChangeText={(value) => {
                    setDraftName(value);
                    clearSavedMessage();
                    setError(null);
                }}
                editable={pending === null}
                style={styles.input}
                placeholder="Tu nombre"
                placeholderTextColor={colors.textSecondary}
            />
            <Pressable
                accessibilityRole="button"
                disabled={pending !== null}
                onPress={() => void save()}
                style={[styles.button, styles.saveButton]}
            >
                <Text style={styles.buttonText}>Guardar</Text>
            </Pressable>
            {saved && <Text accessibilityLiveRegion="polite" style={styles.saved}>Nombre actualizado.</Text>}
            {!confirming && error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
            <Pressable
                accessibilityRole="button"
                disabled={pending !== null}
                onPress={() => {
                    Keyboard.dismiss();
                    setError(null);
                    setConfirming(true);
                }}
                style={[styles.button, styles.deleteButton, styles.deleteAction]}
            >
                <Trash2 size={19} color="#FFFFFF" accessible={false} />
                <Text style={styles.whiteButtonText}>Eliminar nombre</Text>
            </Pressable>
            <Modal transparent visible={confirming} onRequestClose={closeConfirmation}>
                <View style={styles.backdrop}>
                    <View accessibilityViewIsModal style={styles.dialog}>
                        <Text accessibilityRole="header" style={styles.dialogTitle}>¿Eliminar el nombre guardado?</Text>
                        <Text style={styles.dialogDescription}>Volverás a la bienvenida para registrar un nombre.</Text>
                        {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
                        <Pressable
                            accessibilityRole="button"
                            disabled={pending !== null}
                            onPress={closeConfirmation}
                            style={[styles.button, styles.cancelButton]}
                        >
                            <Text style={styles.whiteButtonText}>Cancelar</Text>
                        </Pressable>
                        <Pressable
                            accessibilityRole="button"
                            disabled={pending !== null}
                            onPress={() => void removeName()}
                            style={[styles.button, styles.deleteButton]}
                        >
                            <Text style={styles.whiteButtonText}>
                                {pending === 'delete' ? 'Eliminando…' : 'Eliminar'}
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
    title: { color: colors.text, fontSize: 32, fontWeight: '800', marginBottom: 28 },
    label: { color: colors.textSecondary, fontSize: 14, marginBottom: spacing.sm },
    input: {
        height: 52,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.md,
        backgroundColor: colors.surfaceLight,
        color: colors.text,
        paddingHorizontal: spacing.md,
        fontSize: 17,
    },
    button: {
        marginTop: spacing.md,
        minHeight: 52,
        borderRadius: radius.md,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        padding: spacing.sm,
    },
    saveButton: { backgroundColor: colors.primary },
    deleteButton: { backgroundColor: '#B42336' },
    deleteAction: { marginTop: spacing.xxl },
    buttonText: { color: colors.background, fontWeight: '800', fontSize: 17 },
    whiteButtonText: { color: '#FFFFFF', fontWeight: '800', fontSize: 17 },
    saved: { color: colors.primary, marginTop: 14 },
    error: { color: colors.error, marginTop: spacing.sm },
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.lg,
    },
    dialog: {
        width: '100%',
        maxWidth: 400,
        padding: spacing.lg,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
    },
    dialogTitle: { color: colors.text, fontSize: 20, fontWeight: '800' },
    dialogDescription: { color: colors.text, marginTop: spacing.sm },
    cancelButton: { backgroundColor: colors.surfaceLight },
});
