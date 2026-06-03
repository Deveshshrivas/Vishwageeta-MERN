import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

function parseStatNumber(str) {
    const match = String(str).match(/^([\d,]+\.?\d*)\s*(.*)/);
    if (!match) return { target: null, suffix: str };
    return { target: parseFloat(match[1].replace(/,/g, "")), suffix: match[2] };
}

function AnimatedStat({ number, label, active }) {
    const [display, setDisplay] = useState("0");
    const started = useRef(false);

    useEffect(() => {
        if (!active || started.current) return;
        started.current = true;
        const { target, suffix } = parseStatNumber(number);
        if (target === null) { setDisplay(number); return; }
        const duration = 1800, steps = 60, interval = duration / steps;
        let step = 0;
        const timer = setInterval(() => {
            step++;
            const eased = 1 - Math.pow(1 - step / steps, 3);
            setDisplay(Math.round(eased * target).toLocaleString("en-IN") + (suffix ? " " + suffix : ""));
            if (step >= steps) { clearInterval(timer); setDisplay(number); }
        }, interval);
        return () => clearInterval(timer);
    }, [active, number]);

    return (
        <div className="stat-card">
            <span className="stat-card__number">{display}</span>
            <span className="stat-card__label">{label}</span>
        </div>
    );
}

export default function StatsSection() {
    const { t } = useTranslation('home');
    const sectionRef = useRef(null);
    const [active, setActive] = useState(false);

    const stats = t('stats', { returnObjects: true });

    useEffect(() => {
        const el = sectionRef.current;
        if (!el) return;
        const obs = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) { setActive(true); obs.disconnect(); } },
            { threshold: 0.3 }
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    return (
        <section ref={sectionRef} className="home-stats-section">
            <div className="stats-row">
                {(Array.isArray(stats) ? stats : []).map((stat, i) => (
                    <AnimatedStat key={i} number={stat.number} label={stat.label} active={active} />
                ))}
            </div>
        </section>
    );
}
