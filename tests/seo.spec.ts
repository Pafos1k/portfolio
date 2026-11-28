import { expect, test } from "@playwright/test";

test("initial HTML exposes canonical metadata and connected structured data", async ({ request }) => {
  const response = await request.get("/");
  expect(response.ok()).toBe(true);
  const html = await response.text();

  expect(html).toContain("<title>Vlad Hoila | Software Engineer &amp; Full Stack Developer</title>");
  expect(html).toContain('<link rel="canonical" href="https://vladhoila.com/">');
  expect(html).toContain('<meta property="og:url" content="https://vladhoila.com/">');
  expect(html).toContain('<meta name="twitter:card" content="summary_large_image">');
  expect(html).not.toMatch(/noindex|nofollow/i);

  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  expect(match).not.toBeNull();
  const data = JSON.parse(match![1]);
  const graph = data["@graph"] as Array<Record<string, unknown>>;
  expect(graph.map(entity => entity["@type"])).toEqual(["Person", "WebSite", "ProfilePage"]);
  expect(graph[0].alternateName).toEqual(["Uladzislau Hoila", "Vladislav Hoila", "Владислав Гойло"]);
  expect(graph[2].mainEntity).toEqual({ "@id": "https://vladhoila.com/#person" });
});

test("robots and sitemap expose only the canonical public page", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain("Sitemap: https://vladhoila.com/sitemap.xml");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const xml = await sitemap.text();
  expect(xml).toContain("<loc>https://vladhoila.com/</loc>");
  expect(xml.match(/<url>/g)).toHaveLength(1);
});
