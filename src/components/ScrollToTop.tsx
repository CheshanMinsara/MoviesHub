import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const ScrollToTop = () => {
  const location = useLocation();
  const navType = useNavigationType();

  useEffect(() => {
    if (navType === "POP") {
      const savedPosition = sessionStorage.getItem(`scroll-${location.key}`);
      if (savedPosition) {
        const y = parseInt(savedPosition, 10);
        
        let attempts = 0;
        const interval = setInterval(() => {
          // If document is tall enough to scroll to the target, or we've tried 20 times (1 second)
          if (document.documentElement.scrollHeight >= y + window.innerHeight || attempts > 20) {
            window.scrollTo({ top: y, left: 0, behavior: "instant" });
            if (document.documentElement.scrollHeight >= y + window.innerHeight) {
              clearInterval(interval);
            }
          }
          attempts++;
        }, 50);

        const timeout = setTimeout(() => {
          clearInterval(interval);
          window.scrollTo({ top: y, left: 0, behavior: "instant" });
        }, 1000);

        return () => {
          clearInterval(interval);
          clearTimeout(timeout);
        };
      }
    }

    // Scroll to top for PUSH or REPLACE navigation
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.pathname, location.key, navType]);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    
    const handleScroll = () => {
      // Debounce slightly to avoid excessive sessionStorage writes
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        sessionStorage.setItem(`scroll-${location.key}`, window.scrollY.toString());
      }, 100);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(timeoutId);
    };
  }, [location.key]);

  return null;
};

export default ScrollToTop;
