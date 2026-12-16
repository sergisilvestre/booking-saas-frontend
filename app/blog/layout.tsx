import type { ReactNode } from "react";
import "./blog.css";
import { blog } from "./_lib/data";

export default function BlogLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bk" style={{ ["--bk-accent" as string]: blog.accent }}>
      {children}
    </div>
  );
}
