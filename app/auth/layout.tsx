import { Geist, Geist_Mono, Inter } from "next/font/google"

import "../globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils";


const inter = Inter({subsets:['latin'],variable:'--font-sans'})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {


  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", inter.variable)}
    >
      <body>
        <ThemeProvider>
          <main className="flex relative z-999 items-center justify-center h-dvh pb-12">
            {children}
          </main>
          <footer className="">
            <img src='/auth-wave.png' className={`z-0 absolute bottom-0 dark:opacity-100 opacity-0`} />
            <img src='/auth-wave-light.png' className={`z-0 absolute bottom-0 opacity-100 dark:opacity-0`}/>
          </footer>

        </ThemeProvider>
      </body>
    </html>
  )
}
