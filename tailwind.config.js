import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.{js,ts,jsx,tsx}',
        './src/**/*.{js,ts,jsx,tsx}',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Plus Jakarta Sans', 'Inter', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                brand: {
                    50: '#E7F6F9',
                    100: '#CEECF2',
                    200: '#9FD9E4',
                    300: '#66C1D2',
                    400: '#2DB4CB',
                    500: '#14A2BA', // Vibrant Teal-Cyan (Palette)
                    600: '#13889E',
                    700: '#125D72', // Deep Teal (Palette)
                    800: '#0E4B5D',
                    900: '#0B3B49',
                    950: '#072530',
                },
                pln: {
                    tealDark: '#125D72',
                    teal: '#14A2BA',
                    blue: '#14A2BA',
                    ice: '#E7F6F9',
                    navy: '#125D72',
                    dark: '#072530',
                    yellow: '#EFE62F',
                    yellowLight: '#F6F17A',
                    gray: '#D9D9D9',
                    red: '#E31B23',
                },
            },
        },
    },

    plugins: [forms],
};
