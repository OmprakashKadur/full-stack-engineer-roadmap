/** The main menu, and which pages each item covers. */
export const NAV = [
  { href: "/map", label: "Map", match: ["/map"] },
  {
    href: "/practise",
    label: "Practise",
    match: ["/practise", "/drill", "/mock", "/questions", "/animations", "/problems", "/solutions"],
  },
  { href: "/projects", label: "Build", match: ["/projects"] },
  { href: "/plan", label: "Plan", match: ["/plan", "/tracks"] },
  { href: "/guides/strategy", label: "Guides", match: ["/guides", "/resources"] },
];

export function activeSection(pathname: string): string | undefined {
  return NAV.find((n) => n.match.some((m) => pathname === m || pathname.startsWith(`${m}/`)))?.label;
}
