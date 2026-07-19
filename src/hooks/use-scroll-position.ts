"use client";

import { useState, useEffect } from "react";

interface UseScrollPosition {
  readonly scrollY: number;
  readonly isScrolled: boolean;
}

export function useScrollPosition(): UseScrollPosition {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return { scrollY, isScrolled: scrollY > 20 };
}
