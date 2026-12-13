import React, { createContext, useContext, useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'pln_theme_mode';

interface ThemeContextValue {
    theme: ThemeMode;
    isDark: boolean;
    setTheme: (mode: ThemeMode) => void;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
    theme: 'light',
    isDark: false,
    setTheme: () => {},
    toggleTheme: () => {},
});

function readStoredTheme(): ThemeMode {
    try {
        if (typeof window === 'undefined') return 'light';
        return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
        return 'light';
    }
}

export function applyThemeToDocument(mode: ThemeMode): void {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('dark', mode === 'dark');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
        metaTheme.setAttribute('content', mode === 'dark' ? '#082732' : '#125D72');
    }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [theme, setThemeState] = useState<ThemeMode>(readStoredTheme);

    useEffect(() => {
        applyThemeToDocument(theme);
    }, [theme]);

    const setTheme = (mode: ThemeMode) => {
        setThemeState(mode);
        try {
            window.localStorage.setItem(THEME_STORAGE_KEY, mode);
        } catch {
            // Ignore storage errors
        }
    };

    const toggleTheme = () => {
        setTheme(theme === 'dark' ? 'light' : 'dark');
    };

    return (
        <ThemeContext.Provider
            value={{
                theme,
                isDark: theme === 'dark',
                setTheme,
                toggleTheme,
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    return useContext(ThemeContext);
}

interface ThemeToggleButtonProps {
    className?: string;
    compact?: boolean;
}

export function ThemeToggleButton({ className = '', compact = false }: ThemeToggleButtonProps) {
    const { isDark, toggleTheme } = useTheme();

    return (
        <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? 'Beralih ke Tema Terang' : 'Beralih ke Tema Gelap'}
            aria-label={isDark ? 'Beralih ke Tema Terang' : 'Beralih ke Tema Gelap'}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold border transition-all active:scale-95 shrink-0 ${
                isDark
                    ? 'bg-[#0B3543] hover:bg-[#125D72] text-[#EFE62F] border-[#14A2BA]/40'
                    : 'bg-[#E7F6F9] hover:bg-[#EFE62F9]/40 text-[#125D72] border-[#14A2BA]/45 hover:border-[#125D72]'
            } ${className}`}
        >
            {isDark ? (
                <>
                    <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#EFE62F]" />
                    {!compact && <span className="hidden md:inline text-[#E7F6F9]">Terang</span>}
                </>
            ) : (
                <>
                    <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#125D72]" />
                    {!compact && <span className="hidden md:inline text-[#125D72]">Gelap</span>}
                </>
            )}
        </button>
    );
}
