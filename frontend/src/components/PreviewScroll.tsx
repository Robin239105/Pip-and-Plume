"use client";

import { useEffect } from "react";

const DOWN = 900; // pixels a second
const UP = -6000;

/**
 * Lets alaminrobin.com show this page inside a project card and scroll it on hover. A page can't scroll another
 * site, so it asks: "preview:play" scrolls down, "preview:stop" returns to the top. next.config.ts decides who may
 * frame the page. Does nothing on an ordinary visit.
 */
export function PreviewScroll() {
  useEffect(() => {
    if (window.parent === window) return;
    let frame = 0;

    const scroll = (speed: number) => {
      cancelAnimationFrame(frame);
      let y = window.scrollY;
      let last = performance.now();
      const step = (now: number) => {
        const end = document.documentElement.scrollHeight - window.innerHeight;
        y = Math.max(0, Math.min(end, y + (speed * Math.max(0, now - last)) / 1000));
        last = now;
        window.scrollTo({ top: y, behavior: "instant" });
        if (speed > 0 ? y < end : y > 0) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return;
      if (event.data === "preview:play") scroll(DOWN);
      if (event.data === "preview:stop") scroll(UP);
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage("preview:ready", "*");
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("message", onMessage);
    };
  }, []);

  return null;
}
