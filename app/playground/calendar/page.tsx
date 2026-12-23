import { Alfa_Slab_One, Work_Sans } from "next/font/google";
import { Calendar } from "@/components/playground/calendar";

const display = Alfa_Slab_One({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
});
const text = Work_Sans({ variable: "--font-text", subsets: ["latin"] });

export default function CalendarPage() {
  return <Calendar fonts={`${display.variable} ${text.variable}`} />;
}
