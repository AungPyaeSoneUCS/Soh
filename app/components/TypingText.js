"use client";

import { useEffect, useState } from "react";

export default function TypingText({ text, speed = 55, className = "", cursor = true }) {
  const [value, setValue] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    let i = 0;
    let timer = 0;
    const frame = requestAnimationFrame(() => {
      setValue("");
      setDone(false);
      timer = setInterval(() => {
        i += 1;
        setValue(text.slice(0, i));
        if (i >= text.length) {
          clearInterval(timer);
          setDone(true);
        }
      }, speed);
    });
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
    };
  }, [text, speed]);

  return (
    <span className={className} aria-label={text}>
      {value}
      {cursor && (
        <span className={`inline-block w-[2px] h-[1em] align-[-0.1em] ml-1 bg-pink-200 ${done ? "animate-pulse" : ""}`}>
          &nbsp;
        </span>
      )}
    </span>
  );
}
