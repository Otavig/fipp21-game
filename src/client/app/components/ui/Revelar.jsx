"use client";

import { useEffect, useRef, useState } from "react";


export default function Revelar({ children, atraso = 0, className = "", as: Tag = "div" }) {
  const ref = useRef(null);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisivel(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={className}
      style={{
        opacity: visivel ? 1 : 0,
        transform: visivel ? "none" : "translateY(26px)",
        transition: `opacity .8s var(--suave) ${atraso}ms, transform .8s var(--suave) ${atraso}ms`,
      }}
    >
      {children}
    </Tag>
  );
}
