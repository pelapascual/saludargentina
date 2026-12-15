import "./globals.css";

export const metadata = {
  title: "Salud Argentina | Red Médica, Farmacias y Servicios en Mendoza",
  description: "Encontrá profesionales, centros médicos, farmacias de turno e insumos en Mendoza y toda Argentina."
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
