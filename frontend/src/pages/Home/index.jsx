import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { fetchHomeContent } from "../../features/home/home.slice";
import { fetchEvents } from "../../features/events/events.slice";
import AnimatedHero from "../../components/AnimatedHero";
import NewsTicker from "./components/NewsTicker";
import StatsSection from "./components/StatsSection";
import AboutSection from "./components/AboutSection";
import EventsSection from "./components/EventsSection";
import GitaSwadhyaySection from "./components/GitaSwadhyaySection";
import ServicesSection from "./components/ServicesSection";
import FaqSection from "./components/FaqSection";
import "./Home.scss";
import { Helmet } from "react-helmet-async";
// import InstallPWAButton from "../../components/InstallPwa";

export default function Home() {
    const { t } = useTranslation("home");
    const dispatch = useDispatch();

    const { data, status: homeStatus } = useSelector((state) => state.home);
    const { events } = useSelector((state) => state.events);

    useEffect(() => {
        dispatch(fetchHomeContent());
        dispatch(fetchEvents());
    }, [dispatch]);

    const slides = data.slider?.slides || [];
    const tickerItems = data.ticker?.items || [];
    const faqItems = data.faq?.items || [];

    return (
        <>
        <Helmet>
                <title>Home | VishwaGeeta</title>
        </Helmet>
            {slides.length > 0 ? (
                <AnimatedHero slides={slides} />
            ) : (
                <div className="home-fallback-hero">
                    <div>
                        <img className="home-fallback-hero__logo" src="/images/wb_logo1.png" alt="Vishwa Geeta" />
                        <h1 className="home-fallback-hero__title">{t("fallbackTitle")}</h1>
                        <p className="home-fallback-hero__subtitle">{t("fallbackSubtitle")}</p>
                    </div>
                </div>
            )}


            <NewsTicker items={tickerItems} />
            <StatsSection />
            <AboutSection />
            <EventsSection events={events} />
            <GitaSwadhyaySection />
            <ServicesSection />
            <FaqSection items={faqItems} />
        </>
    );
}
