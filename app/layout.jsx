import "./globals.css";
import PwaRegister from "../components/PwaRegister";
import RemediosAviso from "../components/RemediosAviso";
import InstallBanner from "../components/InstallBanner";
import PieLegal from "../components/PieLegal";
import BottomBar from "../components/BottomBar";
import PopUp from "../components/PopUp";
import Consejo from "../components/Consejo";
import GuiaBienvenida from "../components/GuiaBienvenida";
import AdminBarra from "../components/AdminBarra";

export const metadata = {
  title: "Salud Argentina | Red Médica, Farmacias y Servicios en Mendoza",
  description:
    "Encontrá profesionales, entidades, negocios de salud, farmacias de turno e insumos en Mendoza y toda Argentina.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/apple-touch-icon.png" }
};

export const viewport = { themeColor: "#13213B" };

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Fraunces:ital,wght@1,500&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          crossOrigin=""
        />
        <script src="/medir.js" defer />
      </head>
      <body className="antialiased text-base bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
        <AdminBarra />
        {children}
        <PieLegal />
        <BottomBar />
        <PwaRegister />
        <RemediosAviso />
        <InstallBanner />
        <PopUp />
        <Consejo />
        <GuiaBienvenida />
      </body>
    </html>
  );
}
