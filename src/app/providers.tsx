"use client";

import { ThemeProvider } from "next-themes";
import { paletteInitScript } from "./components/palette-picker";

export default function Providers({ children }: { children: React.ReactNode }) {
  return <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
    <script dangerouslySetInnerHTML={{ __html: paletteInitScript }} />
    {children}
  </ThemeProvider>;
}
