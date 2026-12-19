export type ActionPill = { label: string; href: string; primary?: boolean };

export function adminActionPills(username: string): ActionPill[] {
  return [
    { label: "Client Page", href: `/${username}`, primary: true },
    { label: "Print QR", href: `/admin/${username}/print-qr` },
    { label: "Book for Client", href: `/admin/${username}/book` },
    { label: "Headshot", href: `/admin/${username}/headshot` },
    { label: "Settings", href: `/admin/${username}/settings` },
  ];
}
