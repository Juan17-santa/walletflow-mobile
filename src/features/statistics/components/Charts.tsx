import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useColors, themed, tint, radius, spacing } from '@/theme';
import { amountTextProps, useFinanceStyles } from '../../transactions/components/FinanceUI';
import { formatCOP } from '../../transactions/model';
import type { Period, Report } from '../model';

function Dot({ color }: { color: string }) {
    const styles = useStyles();
    return <View style={[styles.dot, { backgroundColor: color }]} />;
}

export function Comparison({ period, series }: { period: Period; series: Report['series'] }) {
    const colors = useColors();
    const styles = useStyles();
    const ui = useFinanceStyles();
    const metrics = [
        { key: 'income', label: 'Ingresos', color: colors.success },
        { key: 'expense', label: 'Gastos', color: colors.error },
    ] as const;
    const peak = series.reduce((max, row) => Math.max(max, row.income, row.expense), 0);
    const annual = period === 'year';
    const title = { month: 'Por semana', year: 'Por mes', all: 'Por año' };
    return (
        <View style={[ui.card, ui.notice, styles.comparison, annual && styles.annual]}>
            <Text style={ui.heading}>{title[period]}</Text>
            {peak === 0 && <Text style={ui.muted}>No hay movimientos en este período.</Text>}
            {(peak > 0 || annual) && (
                <>
                    <View style={styles.legend}>
                        {metrics.map(metric => (
                            <View key={metric.key} style={ui.row}>
                                <Dot color={metric.color} />
                                <Text style={ui.muted}>{metric.label}</Text>
                            </View>
                        ))}
                    </View>
                    {series.map(row => (
                        <View key={row.label} style={[ui.row, styles.line, styles.comparisonRow, annual && styles.annualRow]}>
                            <Text style={[ui.text, styles.label]}>{row.label}</Text>
                            <View style={[styles.flex, !annual && styles.pair]}>
                                {metrics.map(({ key, color, label }) => (
                                    <View key={key} style={ui.row}>
                                        <View style={styles.track}>
                                            <View style={[styles.bar, { backgroundColor: color, width: `${peak ? 100 * row[key] / peak : 0}%` }]} />
                                        </View>
                                        <Text {...amountTextProps} accessibilityLabel={label + ' ' + formatCOP(row[key])}
                                            style={[styles.value, { color }]}>{formatCOP(row[key])}</Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    ))}
                </>
            )}
        </View>
    );
}

const circumference = 2 * Math.PI * 88;
const percent = new Intl.NumberFormat('es-CO', { style: 'percent', maximumFractionDigits: 1 });

function segmentAngles(breakdown: Report['breakdown']) {
    const angles = [-90];
    for (const { share } of breakdown) {
        angles.push(angles[angles.length - 1] + share * 360);
    }
    return angles;
}

export function Expenses({ breakdown, expense }: Pick<Report, 'breakdown' | 'expense'>) {
    const colors = useColors();
    const styles = useStyles();
    const ui = useFinanceStyles();
    const angles = segmentAngles(breakdown);
    return (
        <View style={[ui.card, ui.notice]}>
            <Text style={ui.heading}>Gastos por categoría</Text>
            {expense === 0 ? <Text style={ui.muted}>No hay gastos en este período.</Text> : (
                <>
                    <View style={styles.ring}>
                        <Svg width="100%" height="100%" viewBox="0 0 200 200">
                            {breakdown.map(({ id, share, color }, index) => (
                                <Circle key={id} cx={100} cy={100} r={88} fill="none" stroke={tint(color, colors)} strokeWidth={22}
                                    transform={`rotate(${angles[index]} 100 100)`}
                                    strokeDasharray={share === 1 ? undefined : [share * circumference, circumference]} />
                            ))}
                        </Svg>
                        <View style={styles.center}>
                            <Text style={ui.muted}>Total gastos</Text>
                            <Text {...amountTextProps} style={styles.total}>{formatCOP(expense)}</Text>
                        </View>
                    </View>
                    {breakdown.map(({ id, label, color, amount, share }) => (
                        <View key={id} style={[ui.row, styles.line]}>
                            <Dot color={tint(color, colors)} />
                            <View style={styles.flex}>
                                <Text style={ui.text}>{label}</Text>
                                <Text style={ui.muted}>{share < 0.0005 ? '< 0,1 %' : percent.format(share)}</Text>
                            </View>
                            <Text {...amountTextProps} style={[ui.text, styles.value]}>{formatCOP(amount)}</Text>
                        </View>
                    ))}
                </>
            )}
        </View>
    );
}

const useStyles = themed(colors => StyleSheet.create({
    flex: { flex: 1, minWidth: 0 },
    dot: { width: 10, height: 10, borderRadius: radius.full },
    legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
    line: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm },
    label: { width: 52, fontSize: 13, fontWeight: '600' },
    comparison: { gap: spacing.xs },
    annual: { gap: 2 },
    comparisonRow: { paddingTop: spacing.xs },
    annualRow: { paddingTop: 2 },
    pair: { gap: 2 },
    track: { flex: 1, height: 9, backgroundColor: colors.border, borderRadius: radius.full },
    bar: { height: '100%', borderRadius: radius.full },
    value: { width: '48%', textAlign: 'right', fontSize: 13, fontWeight: '700' },
    ring: { width: '100%', maxWidth: 220, aspectRatio: 1, alignSelf: 'center' },
    center: { position: 'absolute', left: '17%', right: '17%', top: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', gap: spacing.xs },
    total: { width: '100%', textAlign: 'center', color: colors.text, fontSize: 18, fontWeight: '800' },
}));
