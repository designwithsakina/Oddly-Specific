"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import SmoothScroll from "@/components/SmoothScroll";
import HeroOverlay from "@/components/HeroOverlay";
import SmokeyCursor from "@/components/SmokeyCursor";
import Tunnel from "@/components/Tunnel";
import ShellMenu from "@/components/ShellMenu";
import CornerLogo from "@/components/CornerLogo";
import ProjectsSection from "@/components/ProjectsSection";
import ServicesSection from "@/components/ServicesSection";
import SoundToggle from "@/components/SoundToggle";
import SplashScreen from "@/components/SplashScreen";
import MantaRayCursor from "@/components/MantaRayCursor";
import SparkleCursor from "@/components/SparkleCursor";
import TestimonialsSection from "@/components/TestimonialsSection";
import TestimonialsBlurOverlay from "@/components/TestimonialsBlurOverlay";

// WebGL can't server-render — load the stage on the client only.
const HeroExperience = dynamic(() => import("@/components/HeroExperience"), {
  ssr: false,
});
const Opening = dynamic(() => import("@/components/Opening"), { ssr: false });
const ServicesExperience = dynamic(() => import("@/components/ServicesExperience"), {
  ssr: false,
});

export function PortfolioPage({ isAboutRoute = false, isWorkRoute = false, isServicesRoute = false, isTestimonialsRoute = false }: { isAboutRoute?: boolean; isWorkRoute?: boolean; isServicesRoute?: boolean; isTestimonialsRoute?: boolean }) {
  const [showSplash, setShowSplash] = useState(!isAboutRoute && !isWorkRoute && !isServicesRoute && !isTestimonialsRoute);
  const [hasMouse, setHasMouse] = useState(false); // the custom cursors are for a mouse only, never on phones
  const [webglSupported, setWebglSupported] = useState(true);
  const [video1, setVideo1] = useState<HTMLVideoElement | null>(null);
  const [video2, setVideo2] = useState<HTMLVideoElement | null>(null);

  const [currentSection, setCurrentSection] = useState(() => {
    return isTestimonialsRoute ? "testimonials" : isServicesRoute ? "services" : isWorkRoute ? "work" : isAboutRoute ? "about" : "home";
  });

  // where home and about pick up: the mountains, the waterfall, or asleep if the visit starts further down
  const [openingStart, setOpeningStart] = useState<number | null | undefined>(undefined);

  useEffect(() => {
    // Check if the user was already scrolled past the home/splash section before reload
    const wasScrolled = sessionStorage.getItem("wasScrolled") === "true" || isAboutRoute;
    const wasWorkScrolled = sessionStorage.getItem("wasWorkScrolled") === "true" || isWorkRoute;
    const wasServicesScrolled = sessionStorage.getItem("wasServicesScrolled") === "true" || isServicesRoute;
    const wasTestimonialsScrolled = sessionStorage.getItem("wasTestimonialsScrolled") === "true" || isTestimonialsRoute;
    if (wasScrolled || wasWorkScrolled || wasServicesScrolled || wasTestimonialsScrolled) {
      setShowSplash(false);
      document.documentElement.classList.remove("splash-active");
    }

    // Set correct initial section on client after hydration
    const isTestimonials = window.location.pathname === "/testimonials" || sessionStorage.getItem("wasTestimonialsScrolled") === "true";
    const isServices = window.location.pathname === "/services" || sessionStorage.getItem("wasServicesScrolled") === "true";
    const isWork = window.location.pathname === "/work" || sessionStorage.getItem("wasWorkScrolled") === "true";
    const isAbout = window.location.pathname === "/about" || sessionStorage.getItem("wasScrolled") === "true";
    setOpeningStart(isTestimonials || isServices || isWork ? null : isAbout ? Math.max(6, Number(sessionStorage.getItem("openingStop")) || 6) : 0);
    if (isTestimonials) {
      setCurrentSection("testimonials");
    } else if (isServices) {
      setCurrentSection("services");
    } else if (isWork) {
      setCurrentSection("work");
    } else if (isAbout) {
      setCurrentSection("about");
    }

    const hasWebGL = () => {
      try {
        const canvas = document.createElement("canvas");
        return !!(
          window.WebGLRenderingContext &&
          (canvas.getContext("webgl2") ||
           canvas.getContext("webgl") ||
           (canvas as any).getContext("experimental-webgl"))
        );
      } catch (e) {
        return false;
      }
    };
    setWebglSupported(hasWebGL());
    setHasMouse(window.matchMedia("(hover:hover) and (pointer:fine)").matches);

    // Smoothly fade out the body on page refresh/unload to prevent laggy visual layout splits
    const handleBeforeUnload = () => {
      if (document.body) {
        document.body.style.transition = "opacity 0.2s ease-out";
        document.body.style.opacity = "0";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    const handleSectionChange = (e: Event) => {
      const section = (e as CustomEvent).detail;
      setCurrentSection(section);
    };
    window.addEventListener("section-changed", handleSectionChange);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("section-changed", handleSectionChange);
    };
  }, []);

  return (
    <>
      {showSplash && <SplashScreen onEnter={() => setShowSplash(false)} />}
      
      <SmoothScroll>
        {/* fixed WebGL stage + typographic overlay */}
        {webglSupported && currentSection !== "services" && <HeroExperience video1={video1} video2={video2} />}
        {webglSupported && hasMouse && currentSection !== "services" && <SmokeyCursor />}
        {webglSupported && <ServicesExperience />}
        <HeroOverlay isAboutRoute={isAboutRoute || isWorkRoute || isServicesRoute || isTestimonialsRoute} />
        {openingStart !== undefined && <Opening start={openingStart} />}
        {webglSupported && <Tunnel />}
        <CornerLogo />
        <ProjectsSection isWorkRoute={isWorkRoute} setVideo1={setVideo1} setVideo2={setVideo2} />
        <ServicesSection isServicesRoute={isServicesRoute} />
        <TestimonialsSection isTestimonialsRoute={isTestimonialsRoute} />
        <TestimonialsBlurOverlay />
        {hasMouse && <MantaRayCursor isWorkRoute={isWorkRoute} />}
        {hasMouse && <SparkleCursor isServicesRoute={isServicesRoute} />}
        {!showSplash && <SoundToggle />}
        <ShellMenu />

        <main className="relative z-40">
          {/* the scroll length of the page. The first 5.2 screens belong to the opening, which plays in place */}
          <div className="min-h-[4720vh] pointer-events-none" aria-hidden />
        </main>
      </SmoothScroll>
    </>
  );
}
