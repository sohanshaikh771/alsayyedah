import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Account",
  description: "View your ALSayyedah order history, saved addresses, and exclusive rewards.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

