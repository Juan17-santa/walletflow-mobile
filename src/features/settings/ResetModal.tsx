import { useRef, useState } from 'react';
import { router } from 'expo-router';
import { TriangleAlert } from 'lucide-react-native';
import { ScrollView, Text, TextInput } from 'react-native';
import { spacing, useColors } from '@/theme';
import { FinanceButton, FinanceModal, useFinanceStyles } from '../transactions/components/FinanceUI';
import { RecoveryError, resetApplication } from './reset';

function confirmationCode() {
    const pick = (chars: string) => chars[Math.floor(Math.random() * chars.length)];
    const pair = () => pick('ABCDEFGHJKLMNPQRSTUVWXYZ') + pick('abcdefghijkmnpqrstuvwxyz') + pick('23456789');
    return pair() + pair();
}

export function ResetModal({ onClose }: { onClose: () => void }) {
    const [code] = useState(confirmationCode);
    const [value, setValue] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const lock = useRef(false);
    const colors = useColors();
    const ui = useFinanceStyles();

    async function confirm() {
        if (lock.current || value !== code) return;
        lock.current = true;
        setBusy(true);
        setError('');
        try {
            await resetApplication();
            onClose();
            router.replace('/');
        } catch (issue) {
            setError(issue instanceof RecoveryError ? issue.message : 'No se pudo completar el restablecimiento. Revisa tus datos antes de reintentar.');
            setBusy(false);
            lock.current = false;
        }
    }

    return (
        <FinanceModal onClose={() => { if (!lock.current) onClose(); }}>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: spacing.md }}>
                <TriangleAlert color={colors.error} size={30} />
                <Text style={ui.heading}>¿Restablecer aplicación?</Text>
                <Text style={ui.text}>Se eliminarán permanentemente tu perfil, tus movimientos, tus preferencias y tus metas con todo su historial de aportes y retiros. Esta acción no se puede deshacer.</Text>
                <Text style={ui.muted}>Escribe el código respetando mayúsculas y minúsculas para confirmar.</Text>
                <Text style={[ui.heading, { letterSpacing: 4, textAlign: 'center' }]}>{code}</Text>
                <TextInput accessibilityLabel="Código de confirmación" autoCapitalize="none" autoCorrect={false}
                    editable={!busy} maxLength={code.length} value={value} onChangeText={setValue} style={[ui.card, ui.field]} />
                {!!error && <Text accessibilityRole="alert" style={ui.error}>{error}</Text>}
                <FinanceButton label="Restablecer aplicación" variant="danger" disabled={busy || value !== code} onPress={() => void confirm()} />
                <FinanceButton label="Cancelar" variant="secondary" disabled={busy} onPress={onClose} />
            </ScrollView>
        </FinanceModal>
    );
}
