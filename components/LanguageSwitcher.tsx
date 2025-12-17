import React from 'react';
import { Language } from '../types';

interface LanguageSwitcherProps {
    languages: Language[];
    onSelect: (lang: Language) => void;
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ languages, onSelect }) => {
    return (
        <div className="absolute right-0 top-12 mt-1 w-48 bg-sky-50 text-gray-700 rounded-xl shadow-lg z-10 overflow-hidden border border-gray-200/50">
            <ul className="py-2">
                {languages.map((lang) => (
                    <li key={lang.code}>
                        <a
                            href="#"
                            onClick={(e) => {
                                e.preventDefault();
                                onSelect(lang);
                            }}
                            className="flex items-center px-4 py-2 hover:bg-sky-100 transition-colors"
                        >
                            <lang.flag className="w-5 h-5 mr-3 rounded-sm object-cover" />
                            <span>{lang.name}</span>
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default LanguageSwitcher;