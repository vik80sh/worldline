import Nav from "../components/Nav.js";
import "./globals.css";
export const metadata = { title: "Worldline: what the world is heading towards", description: "Scheduled events, announced targets and forecasts about economies, space, technology and India, with sources." };
export default function RootLayout({ children }) {
  return (<html lang="en"><body><Nav />{children}</body></html>);
}
