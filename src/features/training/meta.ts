export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} · The Jiu-Jitsu Backlog` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} · The Jiu-Jitsu Backlog` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
