import { Gabarito, Atkinson_Hyperlegible_Next } from "next/font/google";
import { Sorter } from "@/components/playground/sorter";

const display = Gabarito({ variable: "--font-display", subsets: ["latin"] });
const text = Atkinson_Hyperlegible_Next({
  variable: "--font-text",
  subsets: ["latin"],
});

export default function SorterPage() {
  return <Sorter fonts={`${display.variable} ${text.variable}`} />;
}
