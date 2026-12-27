import { Tabs } from 'expo-router';
import {
    ArrowLeftRight,
    ChartNoAxesColumn,
    House,
    Settings,
    CircleCheck,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '../../theme';

export const unstable_settings = {
    anchor: 'dashboard',
};

export default function TabsLayout() {
    const colors = useColors();
    const insets = useSafeAreaInsets();

    return (
        <Tabs
            backBehavior="initialRoute"
            screenOptions={{
                headerShown: false,
                lazy: false,

                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textSecondary,

                tabBarStyle: {
                    backgroundColor: colors.surface,
                    borderTopColor: colors.border,
                    height: 70 + insets.bottom,
                    paddingTop: 8,
                    paddingBottom: 8 + insets.bottom,
                },

                tabBarItemStyle: {
                    justifyContent: 'center',
                },

                tabBarLabelPosition: 'below-icon',

                tabBarLabelStyle: {
                    fontSize: 10,
                    fontWeight: '600',
                },

                sceneStyle: {
                    backgroundColor: colors.background,
                },
            }}
        >
            <Tabs.Screen
                name="dashboard"
                options={{
                    title: 'Inicio',
                    tabBarIcon: ({ color, size }) => (
                        <House color={color} size={size} />
                    ),
                }}
            />

            <Tabs.Screen
                name="transactions"
                options={{
                    title: 'Movimientos',
                    tabBarIcon: ({ color, size }) => (
                        <ArrowLeftRight color={color} size={size} />
                    ),
                }}
            />

            <Tabs.Screen
                name="goals"
                options={{
                    title: 'Metas',
                    tabBarIcon: ({ color, size }) => (
                        <CircleCheck color={color} size={size} />
                    ),
                }}
            />

            <Tabs.Screen
                name="statistics"
                options={{
                    title: 'Estadísticas',
                    tabBarIcon: ({ color, size }) => (
                        <ChartNoAxesColumn color={color} size={size} />
                    ),
                }}
            />

            <Tabs.Screen
                name="settings"
                options={{
                    title: 'Ajustes',
                    tabBarIcon: ({ color, size }) => (
                        <Settings color={color} size={size} />
                    ),
                }}
            />
        </Tabs>
    );
}
