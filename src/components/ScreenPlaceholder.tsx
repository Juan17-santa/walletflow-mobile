import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { themed, spacing } from '../theme';

interface Props {
    title: string;
    description: string;
}

export default function ScreenPlaceholder({
    title,
    description,
}: Props) {
    const styles = useStyles();
    return (
        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.description}>{description}</Text>
        </SafeAreaView>
    );
}

const useStyles = themed(colors => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.lg,
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        color: colors.text,
    },
    description: {
        fontSize: 16,
        color: colors.textSecondary,
        marginTop: spacing.sm,
        textAlign: 'center',
    },
}));
