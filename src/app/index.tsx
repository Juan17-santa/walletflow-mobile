import { type ComponentRef, useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { colors, radius, spacing } from '../theme';
import { useUserStore } from '../features/profile/store';

const walletImage = require('../../assets/images/wallet.png');
const dashboardRoutes = ['/dashboard', '/transactions', '/goals', '/statistics'] as const;

async function preloadDashboardRoutes() {
    await Promise.all(dashboardRoutes.map((route) => router.prefetch(route)));
}

export default function WelcomeScreen() {
    const name = useUserStore((state) => state.name);
    const hydrate = useUserStore((state) => state.hydrate);
    const saveName = useUserStore((state) => state.saveName);
    const [ready, setReady] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showNameForm, setShowNameForm] = useState(false);
    const [draftName, setDraftName] = useState('');
    const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

    useEffect(() => {
        void Promise.all([hydrate(), Image.loadAsync(walletImage)]).finally(() => setReady(true));
    }, [hydrate]);

    const enter = useCallback(async () => {
        if (name) {
            setLoading(true);
            await preloadDashboardRoutes();
            router.replace('/dashboard');
        } else setShowNameForm(true);
    }, [name]);

    const continueToDashboard = useCallback(async () => {
        const cleanName = draftName.trim();
        if (!cleanName) return;
        setLoading(true);
        await saveName(cleanName);
        await preloadDashboardRoutes();
        router.replace('/dashboard');
    }, [draftName, saveName]);

    if (!ready || loading) {
        return <LoadingScreen />;
    }

    return (
        <LinearGradient colors={[colors.background, colors.background]} style={styles.container}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined} style={styles.container}>
              <ScrollView ref={scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled"
                  onLayout={() => { if (showNameForm) scroll.current?.scrollToEnd({ animated: false }); }}>
                <Image source={walletImage} contentFit="contain" cachePolicy="memory-disk" style={styles.wallet} accessibilityLabel="Billetera WalletFlow" />
                <Text style={styles.title}>Wallet<Text style={styles.accent}>Flow</Text></Text>
                <Text style={styles.subtitle}>Tus finanzas, bajo control</Text>
                {showNameForm ? (
                    <View style={styles.form}>
                        <Text style={styles.question}>¿Cómo quieres que te llamemos?</Text>
                        <TextInput value={draftName} onChangeText={setDraftName} placeholder="Tu nombre" placeholderTextColor={colors.textSecondary} autoFocus autoCapitalize="words" returnKeyType="done" onSubmitEditing={() => void continueToDashboard()} style={styles.input} />
                        <Pressable onPress={() => void continueToDashboard()} style={styles.button} accessibilityRole="button"><Text style={styles.buttonText}>Continuar</Text></Pressable>
                    </View>
                ) : <Pressable onPress={() => void enter()} style={styles.button} accessibilityRole="button"><Text style={styles.buttonText}>Entrar</Text></Pressable>}
              </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

function LoadingScreen() {
    return <LinearGradient colors={[colors.background, colors.background]} style={styles.loading}><Text style={styles.loadingTitle}>Wallet<Text style={styles.accent}>Flow</Text></Text><ActivityIndicator color={colors.primary} size="large" /><Text style={styles.loadingText}>Preparando tu espacio financiero…</Text></LinearGradient>;
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background }, content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
    loading: { flex: 1, alignItems: 'center', justifyContent: 'center' }, loadingTitle: { fontSize: 40, fontWeight: '800', color: colors.text, marginBottom: spacing.xl }, loadingText: { color: colors.textSecondary, marginTop: spacing.md },
    wallet: { width: '85%', maxWidth: 420, aspectRatio: 1, marginBottom: spacing.md }, title: { fontSize: 40, fontWeight: '800', color: colors.text }, accent: { color: colors.primary }, subtitle: { fontSize: 16, color: colors.text, marginTop: spacing.sm },
    form: { width: '100%', maxWidth: 340, marginTop: spacing.lg, alignItems: 'center' }, question: { color: colors.text, fontSize: 21, fontWeight: '700', textAlign: 'center', marginBottom: spacing.md }, input: { width: '100%', height: 52, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceLight, color: colors.text, paddingHorizontal: spacing.md, fontSize: 17 }, button: { width: '100%', maxWidth: 340, marginTop: spacing.lg, height: 52, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }, buttonText: { color: colors.background, fontSize: 17, fontWeight: '800' },
});
