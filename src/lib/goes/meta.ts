export const pageHead = (title: string, description: string) => ({
  meta: [
    { title: `${title} · EU GOES Import Intelligence` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} · EU GOES Import Intelligence` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ],
});
