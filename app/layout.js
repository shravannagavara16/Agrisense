import "./globals.css";

export const metadata = {
  title: "AgriSense — Smart Farm Intelligence",
  description: "A software-only precision agriculture dashboard with simulated farm data."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
