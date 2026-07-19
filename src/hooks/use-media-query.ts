"use client";

import { useState, useEffect, useCallback } from "react";

interface UseMediaQuery {
  readonly isMobile: boolean;
  readonly isTablet: boolean;
  readonly isDesktop: boolean;
}

export function useMediaQuery(): UseMediaQuery {
  const [matches, setMatches] = useState({
    isMobile: false,
    isTablet: false,
    isDesktop: true,
  });

  const updateMatches = useCallback(() => {
    setMatches({
      isMobile: window.innerWidth < 768,
      isTablet: window.innerWidth >= 768 && window.innerWidth < 1024,
      isDesktop: window.innerWidth >= 1024,
    });
  }, []);

  useEffect(() => {
    updateMatches();
    window.addEventListener("resize", updateMatches);
    return () => window.removeEventListener("resize", updateMatches);
  }, [updateMatches]);

  return matches;
}
