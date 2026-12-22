import { StyleSheet, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Wallet } from 'lucide-react-native';
import { colors, spacing, radius } from '../theme';
import { router } from 'expo-router';
import { Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';

export default function WelcomeScreen() {
    return (
        <LinearGradient
            colors={[colors.background, colors.surface, colors.background]}
            style={styles.container}
        >
            <Pressable
                style={styles.logo}
                onPress={() => {
                    void Haptics.impactAsync(
                        Haptics.ImpactFeedbackStyle.Light
                    );

                    router.replace('/(tabs)/dashboard');
                }}
                accessibilityRole="button"
                accessibilityLabel="Abrir billetera"
            >
                <Wallet
                    size={64}
                    color={colors.primary}
                    strokeWidth={1.5}
                />
            </Pressable>

            <Text style={styles.title}>
                Wallet<Text style={styles.accent}>Flow</Text>
            </Text>

            <Text style={styles.subtitle}>
                Tus finanzas, bajo control.
            </Text>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.lg,
    },
    logo: {
        width: 120,
        height: 120,
        borderRadius: radius.xl,
        backgroundColor: colors.surfaceLight,
        borderWidth: 1,
        borderColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.lg,
    },
    title: {
        fontSize: 40,
        fontWeight: '800',
        color: colors.text,
    },
    accent: {
        color: colors.primary,
    },
    subtitle: {
        fontSize: 16,
        color: colors.textSecondary,
        marginTop: spacing.sm,
        textAlign: 'center',
    },
});