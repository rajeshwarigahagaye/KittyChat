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
      localization={{
        signIn: {
          start: {
            title: "Kitty World",
            subtitle: "Welcome back! ♡",
          },
        },
      }}
      appearance={{
        baseTheme: [dark, neobrutalism],
        layout: {
          logoImageUrl: "/cat_Logo.jpeg",
          logoLinkUrl: "/",
          socialButtonsPlacement: "bottom",
        },
        variables: {
          colorPrimary: "#8b35f5",
          colorBackground: "#fffaff",
          colorInputBackground: "#fffaff",
          colorInputText: "#30104e",
          colorText: "#30104e",
          colorTextSecondary: "#806394",
          borderRadius: "1rem",
        },
        elements: {
          modalBackdrop: {
            backgroundColor: "rgba(22, 8, 39, 0.72)",
            backdropFilter: "blur(4px)",
          },
          cardBox: {
            width: "min(29rem, calc(100vw - 1.5rem))",
            maxWidth: "calc(100vw - 1.5rem)",
            boxShadow: "none",
          },
          card: {
            background: "#fbf2ff",
            border: "2px solid #d7a2ff",
            borderBottom: "0",
            borderRadius: "1.5rem 1.5rem 0 0",
            boxShadow: "none",
          },
          footer: {
            borderLeft: "2px solid #d7a2ff",
            borderRight: "2px solid #d7a2ff",
            borderBottom: "2px solid #d7a2ff",
            borderTop: "0",
            borderRadius: "0 0 1.5rem 1.5rem",
            background: "#fbf2ff",
            boxShadow: "none",
          },
          modalCloseButton: {
            width: "2.5rem",
            height: "2.5rem",
            padding: "0.5rem",
            borderRadius: "50%",
            color: "#7026c5",
            backgroundColor: "#f0e2ff",
          },
          modalCloseButtonIcon: {
            width: "1.25rem",
            height: "1.25rem",
          },
          logoBox: {
            width: "4.5rem",
            height: "4.5rem",
            margin: "0 auto 0.25rem",
          },
          logoImage: {
            width: "100%",
            height: "100%",
            border: "2px solid #8b35f5",
            borderRadius: "50%",
            objectFit: "cover",
          },
          headerTitle: {
            color: "#7026c5",
            fontSize: "1.65rem",
            fontWeight: "800",
          },
          headerSubtitle: {
            color: "#64427c",
            fontSize: "1rem",
          },
          formFieldLabel: {
            color: "#4b2b63",
            fontWeight: "600",
          },
          formFieldInput: {
            minHeight: "3.25rem",
            border: "1px solid #dfb9ff",
            borderRadius: "0.9rem",
            backgroundColor: "#fffaff",
            color: "#30104e",
            boxShadow: "none",
          },
          formButtonPrimary: {
            minHeight: "3.25rem",
            borderRadius: "999px",
            background: "linear-gradient(100deg, #a334f5, #7433f3)",
            boxShadow: "none",
            fontSize: "1rem",
            fontWeight: "700",
          },
          socialButtonsBlockButton: {
            minHeight: "3.25rem",
            border: "1px solid #e4d3f0",
            borderRadius: "999px",
            backgroundColor: "#fff",
            boxShadow: "none",
          },
          socialButtonsBlockButtonText: {
            color: "#30104e",
            fontWeight: "700",
          },
          dividerLine: {
            backgroundColor: "#e5d4f0",
          },
          dividerText: {
            color: "#7026c5",
          },
          footerActionText: {
            color: "#4b2b63",
          },
          footerActionLink: {
            color: "#7026c5",
            fontWeight: "700",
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