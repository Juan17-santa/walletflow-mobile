import { useEffect, type ReactNode } from 'react';
import { ChartNoAxesColumnIncreasing, Plus } from 'lucide-react-native';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors, themed, radius, spacing } from '@/theme';
import { useTransactionStore } from '../store';

export const amountTextProps = Platform.OS === 'web'
    ? {}
    : { adjustsFontSizeToFit: true, numberOfLines: 1 };

export function FinancePage({ children }: { children: ReactNode }) {
    const styles = useFinanceStyles();
    const hydrate = useTransactionStore((state) => state.hydrate);
    useEffect(() => { void hydrate(); }, [hydrate]);

    return (
        <SafeAreaView style={styles.page} edges={['top', 'left', 'right']}>
            <View style={styles.pageContent}>{children}</View>
        </SafeAreaView>
    );
}

export function Brand() {
    const colors = useColors();
    const styles = useFinanceStyles();
    return (
        <View style={styles.row}>
            <ChartNoAxesColumnIncreasing color={colors.primary} size={28} strokeWidth={3} />
            <Text style={styles.brand}>WalletFlow</Text>
        </View>
    );
}

export function FinanceTitle({ title, subtitle }: { title: string; subtitle: string }) {
    const styles = useFinanceStyles();
    return (
        <View style={styles.titleBlock}>
            <Text accessibilityRole="header" style={styles.title}>{title}</Text>
            <Text style={styles.muted}>{subtitle}</Text>
        </View>
    );
}

interface ButtonProps {
    label: string;
    onPress: () => void;
    add?: boolean;
    disabled?: boolean;
    variant?: 'primary' | 'secondary' | 'danger';
}

export function FinanceButton({ label, onPress, add, disabled, variant = 'primary' }: ButtonProps) {
    const colors = useColors();
    const styles = useFinanceStyles();
    return (
        <Pressable
            accessibilityRole="button"
            disabled={disabled}
            onPress={onPress}
            style={({ pressed }) => [
                styles.button,
                variant === 'secondary' && styles.secondary,
                variant === 'danger' && styles.danger,
                (pressed || disabled) && styles.dimmed,
            ]}
        >
            {add && <Plus color={colors.background} size={20} strokeWidth={3} />}
            <Text style={[
                styles.buttonLabel,
                variant === 'secondary' && styles.text,
                variant === 'danger' && styles.error,
            ]}>{label}</Text>
        </Pressable>
    );
}

export function TransactionStatus({ empty }: { empty: string }) {
    const colors = useColors();
    const styles = useFinanceStyles();
    const status = useTransactionStore((state) => state.status);
    const readError = useTransactionStore(state => state.readError);
    const hydrate = useTransactionStore((state) => state.hydrate);

    if (status === 'loading') return <ActivityIndicator color={colors.primary} accessibilityLabel="Cargando movimientos" />;

    return (
        <View style={[styles.card, styles.notice]}>
            <Text style={styles.muted} accessibilityLiveRegion="polite">
                {status === 'error' ? readError : empty}
            </Text>
            {status === 'error' && <FinanceButton label="Reintentar" variant="secondary" onPress={() => void hydrate()} />}
        </View>
    );
}

export function FinanceModal({ children, onClose }: { children: ReactNode; onClose: () => void }) {
    const styles = useFinanceStyles();
    return (
        <Modal transparent animationType="fade" onRequestClose={onClose}>
            <SafeAreaView style={styles.backdrop}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={styles.modalLayout}
                >
                    <View accessibilityViewIsModal style={styles.dialog}>{children}</View>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </Modal>
    );
}

export const useFinanceStyles = themed(colors => StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.background },
    pageContent: { flex: 1, width: '100%', maxWidth: 720, alignSelf: 'center', paddingHorizontal: spacing.md },
    brand: { color: colors.text, fontSize: 20, fontWeight: '800' },
    titleBlock: { flex: 1, minWidth: 0, gap: spacing.xs },
    title: { color: colors.text, fontSize: 32, fontWeight: '800' },
    heading: { color: colors.text, fontSize: 20, fontWeight: '800' },
    text: { color: colors.text },
    muted: { color: colors.textSecondary, fontSize: 15 },
    error: { color: colors.error },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    card: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md },
    notice: { padding: spacing.md, gap: spacing.sm },
    field: { minHeight: 48, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, color: colors.text, fontSize: 16 },
    button: { backgroundColor: colors.primary, borderRadius: radius.md, minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.sm },
    secondary: { backgroundColor: colors.surfaceLight },
    danger: { backgroundColor: colors.surfaceLight, borderWidth: 1, borderColor: colors.error },
    buttonLabel: { color: colors.background, fontSize: 16, fontWeight: '800' },
    dimmed: { opacity: 0.65 },
    backdrop: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.66)' },
    modalLayout: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.md },
    dialog: { width: '100%', maxWidth: 480, maxHeight: '100%', backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, gap: spacing.md },
}));
