import { useEffect, useRef, useState } from "react";
import type { WindowCategory } from "../../shared/ipc-contract";

const WELCOME_BACK_MS = 3000;

// True for a few seconds after the session resumes from time away. While
// paused, the main process reports the category as inactive.
export function useWelcomeBack(category: WindowCategory): boolean {
  const [show, setShow] = useState(false);
  const prevCategory = useRef(category);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const was = prevCategory.current;
    prevCategory.current = category;
    if (was === "inactive" && category !== "inactive") {
      setShow(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setShow(false), WELCOME_BACK_MS);
    } else if (category === "inactive") {
      setShow(false);
    }
  }, [category]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  return show;
}
