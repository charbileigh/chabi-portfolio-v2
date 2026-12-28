import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Check, Moon, Palette, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export const colourShades = [
  { id: "paper", name: "Paper", dark: false },
  { id: "petal", name: "Petal", dark: false },
  { id: "lilac", name: "Lilac", dark: false },
  { id: "peach", name: "Peach sorbet", dark: false },
  { id: "buttercream", name: "Buttercream", dark: false },
  { id: "sky", name: "Sky bloom", dark: false },
  { id: "cherry", name: "Cherry fizz", dark: false },
  { id: "iris", name: "Iris purple", dark: false },
  { id: "rose", name: "Dusk rose", dark: true },
  { id: "evening-lilac", name: "Evening lilac", dark: true },
  { id: "mauve", name: "Soft mauve", dark: true },
  { id: "blue-hour", name: "Blue hour", dark: true },
  { id: "cocoa", name: "Cocoa bloom", dark: true },
  { id: "midnight", name: "Midnight bloom", dark: true },
  { id: "ocean", name: "Ocean dusk", dark: true },
  { id: "deep-iris", name: "Deep iris", dark: true },
] as const;
type Shade = (typeof colourShades)[number]["id"];
export function resolveShade(value: string | null): Shade {
  if (value === "meadow") return "lilac";
  if (value === "sage") return "evening-lilac";
  return colourShades.find((shade) => shade.id === value)?.id ?? (value === "dark" ? "rose" : "lilac");
}
const ColourModeContext = createContext<{ shade: Shade; choose: (shade: Shade) => void }>({ shade: "lilac", choose: () => {} });
const key = "chabi-colour-mode";
function applyShade(shade: Shade) {
  document.documentElement.classList.toggle("dark", colourShades.some((item) => item.id === shade && item.dark));
  document.documentElement.dataset["shade"] = shade;
}

export function ColourModeProvider({ children }: { children: ReactNode }) {
  const [shade, setShade] = useState<Shade>("lilac");
  useEffect(() => {
    try {
      const next = resolveShade(localStorage.getItem(key));
      setShade(next);
      applyShade(next);
    } catch { /* Keep the light palette when storage is unavailable. */ }
  }, []);

  const choose = (next: Shade) => {
    setShade(next);
    applyShade(next);
    try { localStorage.setItem(key, next); } catch { /* The switch still works without storage. */ }
  };

  return <ColourModeContext.Provider value={{ shade, choose }}>{children}</ColourModeContext.Provider>;
}

export function ColourModeSwitch() {
  const { shade, choose } = useContext(ColourModeContext);
  return (
    <Popover>
      <PopoverTrigger asChild><Button variant="outline" size="icon-lg" className="no-print shrink-0 rounded-full" aria-label="Choose colour shade" title="Choose colour shade"><Palette /></Button></PopoverTrigger>
      <PopoverContent align="end" className="z-[80] max-h-[calc(100dvh-6rem)] w-72 overflow-y-auto">
        {[false, true].map((dark) => <div key={String(dark)} className={dark ? "mt-4 border-t pt-4" : ""}>
          <p className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">{dark ? <Moon className="size-3.5" /> : <Sun className="size-3.5" />}{dark ? "Soft dark" : "Light"}</p>
          <div className="grid grid-cols-3 gap-2">
            {colourShades.filter((item) => item.dark === dark).map((item) => <Button key={item.id} variant="ghost" className="h-auto flex-col gap-2 px-1 py-2 text-xs whitespace-normal" aria-label={item.name} aria-pressed={shade === item.id} onClick={() => choose(item.id)}>
              <span data-swatch={item.id} className="shade-swatch grid size-10 place-items-center rounded-full border">{shade === item.id && <Check className="size-4" />}</span>
              {item.name}
            </Button>)}
          </div>
        </div>)}
      </PopoverContent>
    </Popover>
  );
}