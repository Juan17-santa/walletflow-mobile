import { usePreferences } from '../features/settings/preferences';

const emerald = '#007956';
const green = '#00D084';
const white = '#FFFFFF';

export const dark = {
    background: '#061525',
    surface: '#10283D',
    surfaceLight: '#19364D',

    primary: green,
    secondary: '#0077FF',
    accent: '#8AFF57',

    text: '#F5F9FF',
    textSecondary: '#94A3B8',

    success: green,
    error: '#FF5263',
    warning: '#FFB547',

    border: '#20384D',
    header: '#091C29',
    neutral: white,
    danger: '#B42336',
    white,
    transparent: 'transparent',
} as const;

type Colors = { [K in keyof typeof dark]: string };
const light: Colors = {
    ...dark,
    background: '#F5F8FB',
    surface: dark.white,
    surfaceLight: '#E7F2F0',
    header: dark.white,
    neutral: dark.surface,
    primary: emerald,
    success: emerald,
    secondary: '#155BB6',
    accent: emerald,
    text: dark.surface,
    textSecondary: '#485F72',
    border: '#CBD9E1',
    error: dark.danger,
    warning: '#925A00',
};

export function useColors(): Colors {
    return usePreferences(state => state.mode === 'light' ? light : dark);
}

export function themed<T>(build: (colors: Colors) => T) {
    const styles = { dark: build(dark), light: build(light) };
    return function useStyles() {
        return usePreferences(state => styles[state.mode]);
    };
}

// Keep the original hue while increasing contrast on pale surfaces.
export function tint(hex: string, colors: Colors) {
    if (colors === dark) return hex;
    return hex.replace(/[a-f\d]{2}/gi, pair => Math.round(parseInt(pair, 16) * 0.54).toString(16).padStart(2, '0'));
}
