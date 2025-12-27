import { Sun, Moon, Monitor, Languages } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useState, useRef, useEffect } from 'react'; // Added import

const SettingsToggle = () => {
    const { theme, setTheme } = useTheme();
    const { language, setLanguage, t } = useLanguage();
    const [isLangOpen, setIsLangOpen] = useState(false);
    const [isThemeOpen, setIsThemeOpen] = useState(false);

    // Add refs for click-outside detection
    const langRef = useRef(null);
    const themeRef = useRef(null);

    // Handle click outside to close dropdowns
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (langRef.current && !langRef.current.contains(event.target)) {
                setIsLangOpen(false);
            }
            if (themeRef.current && !themeRef.current.contains(event.target)) {
                setIsThemeOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);


    return (
        <div className="flex gap-2">
            {/* Language Toggle */}
            <div className="relative" ref={langRef}>
                <button
                    onClick={() => setIsLangOpen(!isLangOpen)}
                    className="p-2 rounded-lg bg-white/10 text-white/80 hover:bg-white/20 hover:text-white transition-colors"
                    title="Change Language"
                >
                    <Languages size={20} />
                </button>
                {isLangOpen && (
                    <div className="absolute bottom-full left-0 mb-2 w-32 bg-white rounded-lg shadow-xl overflow-hidden border border-gray-200 z-50 text-gray-800">
                        <button onClick={() => { setLanguage('en'); setIsLangOpen(false); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${language === 'en' ? 'bg-indigo-50 font-medium text-indigo-600' : ''}`}>English</button>
                        <button onClick={() => { setLanguage('hi'); setIsLangOpen(false); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${language === 'hi' ? 'bg-indigo-50 font-medium text-indigo-600' : ''}`}>हिंदी</button>
                        <button onClick={() => { setLanguage('gu'); setIsLangOpen(false); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${language === 'gu' ? 'bg-indigo-50 font-medium text-indigo-600' : ''}`}>ગુજરાતી</button>
                    </div>
                )}
            </div>

            {/* Theme Toggle */}
            <div className="relative" ref={themeRef}>
                <button
                    onClick={() => setIsThemeOpen(!isThemeOpen)}
                    className="p-2 rounded-lg bg-white/10 text-white/80 hover:bg-white/20 hover:text-white transition-colors"
                >
                    {theme === 'system' ? <Monitor size={20} /> : theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
                </button>
                {isThemeOpen && (
                    <div className="absolute bottom-full left-0 mb-2 w-32 bg-white rounded-lg shadow-xl overflow-hidden border border-gray-200 z-50 text-gray-800">
                        <button onClick={() => { setTheme('light'); setIsThemeOpen(false); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex items-center gap-2 ${theme === 'light' ? 'bg-indigo-50 font-medium text-indigo-600' : ''}`}>
                            <Sun size={16} /> Light
                        </button>
                        <button onClick={() => { setTheme('dark'); setIsThemeOpen(false); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex items-center gap-2 ${theme === 'dark' ? 'bg-indigo-50 font-medium text-indigo-600' : ''}`}>
                            <Moon size={16} /> Dark
                        </button>
                        <button onClick={() => { setTheme('system'); setIsThemeOpen(false); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex items-center gap-2 ${theme === 'system' ? 'bg-indigo-50 font-medium text-indigo-600' : ''}`}>
                            <Monitor size={16} /> System
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SettingsToggle;
