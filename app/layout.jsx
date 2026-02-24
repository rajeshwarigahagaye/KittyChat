import "./globals.css";
import Shell from "../src/Layout/Shell/Shell";
import { ClerkProvider } from "@clerk/nextjs";
import { Inter } from "next/font/google";
import { dark, neobrutalism } from '@clerk/themes';

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Kitty",
  description: "Converted to Next.js",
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