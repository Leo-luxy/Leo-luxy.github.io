import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { LocaleProvider } from "@/context/LocaleContext";
import { SolarSystemBackground } from "@/components/SolarSystemBackground";
import { GlobalToast } from "@/components/GlobalToast";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Leo Luxy — Projects & Research",
  description:
    "Personal portfolio of Leo Luxy featuring open-source software, Antigravity IDE plugin tools, and empirical quantitative research.",
  icons: {
    icon: "/images/avatar.png",
  },
};

const THEME_INIT_SCRIPT = `
(function(){
  try {
    var t = localStorage.getItem('leo-luxy-theme');
    var cls = (t === 'light' || t === 'dark') ? t : 'dark';
    document.documentElement.classList.remove('dark', 'light');
    document.documentElement.classList.add(cls);
  } catch (e) {
    document.documentElement.classList.add('dark');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className={`${GeistSans.variable} ${GeistMono.variable} min-h-screen antialiased`}>
        <ThemeProvider>
          <LocaleProvider>
            <SolarSystemBackground />
            <GlobalToast />
            <div className="particles-passthrough relative z-10 flex min-h-screen flex-col">
              <Navbar />
              <main className="flex-1 pt-16">{children}</main>
              <Footer />
            </div>
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
