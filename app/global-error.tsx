"use client";

import ErrorScreen from "./error";

export default function GlobalError({ error }: { error: Error }) {
  return <html lang="en"><body><ErrorScreen error={error} /></body></html>;
}
