import { useTranslation } from 'react-i18next';

const LANGUAGES = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'Hindi' },
    { code: 'sa', label: 'Sanskrit' },
];

export default function LanguageSelector() {
    const { i18n } = useTranslation();

    return (
        <select
            className="lang-selector"
            value={i18n.language?.split('-')[0]}
            onChange={(e) => i18n.changeLanguage(e.target.value)}
            aria-label="Select language"
        >
            {LANGUAGES.map(({ code, label }) => (
                <option key={code} value={code}>{label}</option>
            ))}
        </select>
    );
}
