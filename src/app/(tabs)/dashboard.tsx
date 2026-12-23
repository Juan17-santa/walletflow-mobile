import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUserStore } from '../../features/profile/store';
import { colors } from '../../theme';

export default function DashboardScreen() {
    const name = useUserStore((state) => state.name);
    return <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}><Text style={styles.title}>{name ? `¡Hola, ${name}!` : '¡Hola!'}</Text><Text style={styles.description}>El resumen de tus finanzas.</Text></SafeAreaView>;
}

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: colors.background, padding: 24 }, title: { color: colors.text, fontSize: 32, fontWeight: '800' }, description: { color: colors.textSecondary, fontSize: 16, marginTop: 8 } });
