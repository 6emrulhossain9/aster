import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FriendNet — Make real friends",
  description: "A global friend-making social platform matched by age and interests.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
