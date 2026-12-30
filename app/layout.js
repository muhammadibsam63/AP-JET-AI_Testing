import "@fontsource-variable/manrope";
import "./globals.css";

export const metadata = {
  title: {
    default: "TaskFlow — Smart Task Manager",
    template: "%s · TaskFlow",
  },
  description:
    "TaskFlow is a premium, database-backed task manager with priorities, search, smart filters, and live progress insights.",
  applicationName: "TaskFlow",
  keywords: ["TaskFlow", "task manager", "productivity", "to-do", "dashboard"],
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f6fd" },
    { media: "(prefers-color-scheme: dark)", color: "#060913" },
  ],
};

const themeScript = `(function(){try{var stored=localStorage.getItem("taskflow-theme");var dark=stored?stored==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;var root=document.documentElement;root.classList.toggle("dark",dark);root.style.colorScheme=dark?"dark":"light";}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
