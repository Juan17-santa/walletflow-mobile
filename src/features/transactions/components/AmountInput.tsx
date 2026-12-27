import { TextInput } from 'react-native';
import { useColors } from '@/theme';
import { parseAmount } from '../model';
import { useFinanceStyles } from './FinanceUI';

function displayAmount(value: string) {
    if (!/^\d+$/.test(value)) return value;
    return '$ ' + value.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function AmountInput({ amount, onChange, busy, label = 'Monto en COP' }: {
    amount: string;
    onChange: (value: string) => void;
    busy: boolean;
    label?: string;
}) {
    const colors = useColors();
    const shared = useFinanceStyles();
    return (
        <TextInput accessibilityLabel={label} inputMode="numeric" editable={!busy} value={displayAmount(amount)}
            onChangeText={(value) => {
                const clean = value.replace(/^\$\s*/, '').trim();
                const previous = displayAmount(amount);
                const editingGroups = previous.startsWith('$ ') && value.startsWith('$ ') &&
                    Math.abs(previous.length - value.length) === 1 &&
                    clean.split('.').length <= previous.split('.').length;
                const valid = /^[\d.]*$/.test(clean) && (editingGroups || !Number.isNaN(parseAmount(clean)));
                onChange(valid ? clean.replaceAll('.', '') : clean);
            }}
            placeholder="0" placeholderTextColor={colors.textSecondary} style={[shared.card, shared.field]} />
    );
}
