import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowUp } from "lucide-react";
import "./RedScrollTopButton.css";

export function RedScrollTopButton() {
  const [visible, setVisible] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 2);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      className="red-scroll-top"
      aria-label="Nach oben"
      title="Nach oben"
      onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })}
    >
      <ArrowUp size={17} />
    </button>
  );
}
