import "./globals.css";
import Shell from "../src/Layout/Shell/Shell";
import { ClerkProvider } from "@clerk/nextjs";
import { Inter } from "next/font/google";
import { dark, neobrutalism } from '@clerk/themes';

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  metadataBase: new URL("https://kitty.example.com"),
  title: {
    default: "Kitty",
    template: "%s | Kitty",
  },
  description: "Share and discover delightful pet photos, find fellow animal lovers, and chat with the Kitty community.",
  applicationName: "Kitty",
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    title: "Kitty",
    description: "Share and discover delightful pet photos, find fellow animal lovers, and chat on Kitty.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kitty",
    description: "Share and discover delightful pet photos, find fellow animal lovers, and chat on Kitty.",
  },
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider
      appearance={{
        baseTheme: [dark, neobrutalism],
        elements: {
          // Shrinks the crossmark (close button) box
          modalCloseButton: {
            width: '24px',
            height: '24px',
            padding: '4px',
          },
          modalCloseButtonIcon: {
            width: '12px',
            height: '12px',
          },
          // Styles the Google/Social buttons text to white
          socialButtonsBlockButtonText: {
            color: 'white',
            fontWeight: '600',
          },
          socialButtonsBlockButton: {
            borderColor: '#444',
            '&:hover': {
              backgroundColor: '#333',
            }
          },
        }
      }}
    >
      <html lang="en">
        <body className={`${inter.className} antialiased`}>
          <Shell>{children}</Shell>
        </body>
      </html>
    </ClerkProvider>
  );
}