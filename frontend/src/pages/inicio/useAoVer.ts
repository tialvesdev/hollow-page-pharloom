import { useEffect, useRef, useState } from 'react';

/** Fica true na primeira vez que o elemento aparece na tela, e não volta. */
export function useAoVer<T extends Element>(limiar = 0.2) {
  const ref = useRef<T>(null);
  const [visto, setVisto] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || visto) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisto(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisto(true);
          obs.disconnect();
        }
      },
      { threshold: limiar },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [limiar, visto]);

  return [ref, visto] as const;
}
