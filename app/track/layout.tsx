import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Track Your Order",
  description:
    "Check live delivery status of your ALSayyedah modest fashion order using your Order ID or WhatsApp reference.",
  alternates: {
    canonical: "/track",
  },
};

export default function TrackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

