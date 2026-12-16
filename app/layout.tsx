import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./portfolio/pine.css";

export const metadata: Metadata = {
  title: "Abdilahi Portfolio",
  description: "Full-stack developer portfolio.",
  icons: { icon: "/api/profile-icon", apple: "/api/profile-icon" },
};

const themeScript = `try{document.documentElement.dataset.portfolioTheme=location.pathname.startsWith('/admin')||localStorage.getItem('portfolio-theme')==='dark'?'dark':'light'}catch{}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={GeistSans.variable + " " + GeistMono.variable}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
