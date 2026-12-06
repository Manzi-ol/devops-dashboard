import "./globals.css";

export const metadata = {
  title: 'DevOps Dashboard',
  description: 'A DevOps control room: service health derived from recent checks, uptime percentages, incident severity and an incident queue, plus a deploy pipeline view.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
