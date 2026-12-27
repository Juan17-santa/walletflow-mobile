import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors, themed, radius, spacing } from '@/theme';
import { dateKey, dayLabel, localDate, monthLabel } from '../model';
import { useFinanceStyles } from './FinanceUI';

export function MonthStepper({ month, onChange }: { month: string; onChange: (month: string) => void }) {
    const colors = useColors();
    const styles = useStyles();
    const shared = useFinanceStyles();
    function move(offset: number) {
        const date = localDate(`${month}-01`);
        date.setMonth(date.getMonth() + offset);
        onChange(dateKey(date).slice(0, 7));
    }

    return (
        <View style={shared.row}>
            <Pressable accessibilityRole="button" accessibilityLabel="Mes anterior" onPress={() => move(-1)} style={styles.arrow}>
                <ChevronLeft color={colors.text} size={22} />
            </Pressable>
            <Text accessibilityLiveRegion="polite" style={styles.month}>{monthLabel(month)}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Mes siguiente" onPress={() => move(1)} style={styles.arrow}>
                <ChevronRight color={colors.text} size={22} />
            </Pressable>
        </View>
    );
}

const weekdays = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

export function Calendar({ month, selected, onMonthChange, onSelect }: {
    month: string;
    selected: string;
    onMonthChange: (month: string) => void;
    onSelect: (date: string) => void;
}) {
    const styles = useStyles();
    const shared = useFinanceStyles();
    const first = localDate(`${month}-01`);
    const offset = (first.getDay() + 6) % 7;
    const last = new Date(first);
    last.setMonth(last.getMonth() + 1, 0);
    const weeks = Math.ceil((offset + last.getDate()) / 7);

    return (
        <View style={[shared.card, styles.calendar]}>
            <MonthStepper month={month} onChange={onMonthChange} />
            <View style={styles.week}>
                {weekdays.map((day, index) => <Text key={index} style={styles.weekday}>{day}</Text>)}
            </View>
            {Array.from({ length: weeks }, (_, week) => (
                <View key={week} style={styles.week}>
                    {weekdays.map((_, index) => {
                        const day = week * 7 + index - offset + 1;
                        if (day < 1 || day > last.getDate()) return <View key={index} style={styles.cell} />;
                        const date = `${month}-${String(day).padStart(2, '0')}`;
                        const active = date === selected;
                        return (
                            <Pressable
                                key={index}
                                accessibilityRole="button"
                                accessibilityLabel={dayLabel(date)}
                                accessibilityState={{ selected: active }}
                                onPress={() => onSelect(date)}
                                style={[styles.cell, active && styles.active]}
                            >
                                <Text style={[shared.text, active && styles.activeText]}>{day}</Text>
                            </Pressable>
                        );
                    })}
                </View>
            ))}
        </View>
    );
}

const useStyles = themed(colors => StyleSheet.create({
    arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    month: { flex: 1, color: colors.text, fontSize: 16, fontWeight: '700', textAlign: 'center' },
    calendar: { padding: spacing.sm },
    week: { flexDirection: 'row' },
    weekday: { flex: 1, color: colors.textSecondary, textAlign: 'center', paddingVertical: spacing.sm },
    cell: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm },
    active: { backgroundColor: colors.primary },
    activeText: { color: colors.background, fontWeight: '800' },
}));
