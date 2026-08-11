const fs = require('fs');

const code = `import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const scrollPositions = useRef<Record<string, number>>({});

  useEffect(() => {
    const handleScroll = () => {
      scrollPositions.current[pathname] = window.scrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  useEffect(() => {
    if (navigationType === "POP") {
      const savedPosition = scrollPositions.current[pathname];
      if (savedPosition !== undefined) {
        setTimeout(() => window.scrollTo(0, savedPosition), 0);
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return null;
};

export default ScrollToTop;
`;

fs.writeFileSync('src/components/ScrollToTop.tsx', code);
console.log("Patched ScrollToTop to handle scroll restoration");
