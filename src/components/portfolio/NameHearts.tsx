import { Heart } from "lucide-react";

export function NameHearts({ children }: { children: React.ReactNode }) {
  return (
    <span className="name-hearts relative inline-block">
      {children}
      <span className="name-heart-burst pointer-events-none absolute inset-0" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => <Heart key={i} className="welcome-heart" />)}
      </span>
    </span>
  );
}