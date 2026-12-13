import { ViewTransition, type ReactNode } from "react";

export default function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="noir-page-enter" exit="noir-page-exit" default="none">
      <div className="flex min-h-screen flex-col">{children}</div>
    </ViewTransition>
  );
}
