"use client";

import { useEffect, useRef } from "react";
import { opening } from "@/lib/state";
import { dropDoor, prepareDoor } from "@/lib/fog";
import { PLACES, travel, whereAmI, type Place } from "@/lib/journey";

/** The oyster in the corner. Everything it does lives in lib/menu: menu.js moves it, pearls.js draws it. */
export default function ShellMenu() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let dead = false, made: { end: () => void } | null = null;
    // @ts-ignore plain JS
    import("@/lib/menu/menu.js").then(({ menu }) => {
      if (dead || !root.current) return;
      made = menu(root.current, PLACES, {
        where: whereAmI,
        onOpen: (open: boolean) => { if (open) prepareDoor(); else setTimeout(dropDoor, 1200); }, // the porthole that covers the change
        onGo: (id: Place) => { if (id !== whereAmI() || (opening.active && opening.stop !== 0 && opening.stop !== 6)) travel(id); },
      });
    });
    return () => { dead = true; made?.end(); };
  }, []);
  return <div ref={root} className="shell-menu" />;
}
