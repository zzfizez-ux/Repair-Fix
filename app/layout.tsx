import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/barlow-condensed/800-italic.css";
import "./style.css";
export const metadata = {
  title: "Repair&Fix | Deine Reparatur",
  description: "Fahrzeug auswählen, Anleitungen finden und Wartung planen.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
