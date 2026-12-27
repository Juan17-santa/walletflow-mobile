import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { usePreferences } from '@/features/settings/preferences';
import { FinanceButton, useFinanceStyles } from '@/features/transactions/components/FinanceUI';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColors } from '../theme';

export default function RootLayout() {
    const colors = useColors();
    const ui = useFinanceStyles();
    const { mode, status, hydrate } = usePreferences();
    useEffect(() => { void hydrate(); }, [hydrate]);

    if (status === 'loading') return null;
    if (status === 'error') {
        return (
            <View style={[ui.page, ui.notice, { justifyContent: 'center' }]}>
                <Text style={ui.text}>No se pudieron cargar las preferencias.</Text>
                <FinanceButton label="Reintentar" onPress={() => void hydrate()} />
            </View>
        );
    }

    return (
        <>
            <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />

            <Stack
                screenOptions={{
                    headerShown: false,
                    contentStyle: {
                        backgroundColor: colors.background,
                    },
                    animation: 'fade',
                }}
            />
        </>
    );
}
