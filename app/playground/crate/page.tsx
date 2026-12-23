import { Bowlby_One, Instrument_Sans } from "next/font/google";
import { Crate } from "@/components/playground/crate";

const display = Bowlby_One({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
});
const text = Instrument_Sans({ variable: "--font-text", subsets: ["latin"] });

export default function CratePage() {
  return <Crate fonts={`${display.variable} ${text.variable}`} />;
}
