import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { FiDownload, FiX } from "react-icons/fi";
import { pwaInstallHandler } from "pwa-install-handler";

export default function AppDownloadBanner() {
    const { t } = useTranslation("home");
    const [canInstall, setCanInstall] = useState(false);
    const [dismissed, setDismissed] = useState(
        () => sessionStorage.getItem("pwa-banner-dismissed") === "1"
    );

    useEffect(() => {
        const listener = (can) => setCanInstall(can);
        pwaInstallHandler.addListener(listener);
        return () => pwaInstallHandler.removeListener(listener);
    }, []);

    const handleInstall = () => {
        pwaInstallHandler.install();
    };

    const handleDismiss = () => {
        sessionStorage.setItem("pwa-banner-dismissed", "1");
        setDismissed(true);
    };

    if (!canInstall || dismissed) return null;

    return (
        <div className="app-download-banner">
            <div className="app-download-banner__text">
                <span className="app-download-banner__title">
                    {t("appBanner.title", "Install Vishwa Geeta App")}
                </span>
                <span className="app-download-banner__sub">
                    {t("appBanner.subtitle", "Add to your home screen for quick access")}
                </span>
            </div>
            <div className="app-download-banner__actions">
                <button className="app-download-btn" onClick={handleInstall}>
                    <FiDownload size={15} />
                    {t("appBanner.button", "Install App")}
                </button>
                <button className="app-download-dismiss" onClick={handleDismiss} aria-label="Dismiss">
                    <FiX size={16} />
                </button>
            </div>
        </div>
    );
}
