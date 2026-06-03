import { useSelector } from "react-redux";
import { FaFacebookF, FaTwitter, FaInstagram, FaYoutube, FaLinkedinIn } from "react-icons/fa";
import { SITE_DEFAULTS } from "../constants/siteDefaults";

const SOCIAL_META = [
    { key: "social_facebook", icon: FaFacebookF, label: "Facebook" },
    { key: "social_twitter", icon: FaTwitter, label: "Twitter" },
    { key: "social_instagram", icon: FaInstagram, label: "Instagram" },
    { key: "social_youtube", icon: FaYoutube, label: "YouTube" },
    { key: "social_linkedin", icon: FaLinkedinIn, label: "LinkedIn" },
];

/**
 * Renders social icon links from site settings, falling back to SITE_DEFAULTS.
 * Hides a link only if both settings and defaults have no value for it.
 * @param {{ size?: number, className?: string }} props
 */
export default function SocialLinks({ size = 12, className = "" }) {
    const settings = useSelector((s) => s.siteSettings.data);

    const links = SOCIAL_META.filter(({ key }) => settings?.[key] || SITE_DEFAULTS[key]);

    if (!links.length) return null;

    return (
        <>
            {links.map(({ key, icon: Icon, label }) => (
                <a
                    key={key}
                    href={settings?.[key] || SITE_DEFAULTS[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className={className}
                >
                    <Icon size={size} />
                </a>
            ))}
        </>
    );
}
