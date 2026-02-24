// src/Layout/layout.tsx
import { ClerkProvider } from '@clerk/nextjs'
import { dark, neobrutalism, shadesOfPurple } from '@clerk/themes'
import "geist/font/sans";
import "geist/font/mono";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      appearance={{
        baseTheme: [dark, neobrutalism],
        elements: {
          // --- Close Button (Crossmark) Styling ---
          modalCloseButton: {
            width: '24px',
            height: '24px',
            padding: '4px',
          },
          modalCloseButtonIcon: {
            width: '12px',
            height: '12px',
          },
          // --- Google/Social Buttons Styling ---
          socialButtonsBlockButtonText: {
            color: 'white', // Changes "Continue with Google" to white
            fontWeight: '600',
          },
          socialButtonsBlockButton: {
            borderColor: '#444', 
            '&:hover': {
              backgroundColor: '#333',
            }
          },
          // --- Font Styling ---
          rootBox: { fontFamily: 'Geist Sans, sans-serif' }
        }
      }}
    >
      <div className="min-h-screen bg-black text-white">
        {children}
      </div>
    </ClerkProvider>
    // <ClerkProvider
    //   appearance={{
    //     baseTheme: [dark, neobrutalism],
    //     elements: {
    //       // This shrinks the box around the 'X'
    //       modalCloseButton: {
    //         width: '24px',
    //         height: '24px',
    //         padding: '4px',
    //       },
    //       // This shrinks the actual 'X' icon
    //       modalCloseButtonIcon: {
    //         width: '12px',
    //         height: '12px',
    //       },
    //       rootBox: { fontFamily: 'Geist Sans, sans-serif' }
    //     }
    //     socialButtonsBlockButtonText: {
    //         color: 'white', // Forces the "Continue with Google" text to white
    //         fontWeight: '600',
    //       },
    //       socialButtonsBlockButton: {
    //         borderColor: '#444', // Optional: makes the button border subtler
    //         '&:hover': {
    //           backgroundColor: '#333',
    //         }
    //   }}
    // >
    //   <div className="min-h-screen bg-black text-white">
    //     {children}
    //   </div>
    // </ClerkProvider>
  )
}