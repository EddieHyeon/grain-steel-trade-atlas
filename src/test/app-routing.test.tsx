import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it.each(["/japan-export-overview", "/china-export-overview", "/china-laminations-overview"])("matches copied export tab %s", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes(path).at(-1)?.routeId).toBe(path);
  });
  it("matches the Türkiye Laminations & Cores country detail page", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/turkey-laminations-country").at(-1)?.routeId).toBe("/turkey-laminations-country");
    expect(router.matchRoutes("/swiss-laminations-country").at(-1)?.routeId).toBe("/swiss-laminations-country");
  });
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches a page for /laminations instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/laminations");

    expect(matches.at(-1)?.routeId).toBe("/laminations");
  });

  it("matches a page for /laminations-overview instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/laminations-overview");

    expect(matches.at(-1)?.routeId).toBe("/laminations-overview");
  });

  it("matches a page for /laminations-country instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/laminations-country");

    expect(matches.at(-1)?.routeId).toBe("/laminations-country");
  });

  it("matches a page for /swiss-country instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/swiss-country");

    expect(matches.at(-1)?.routeId).toBe("/swiss-country");
  });

  it("matches a page for /serbia-country instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/serbia-country");

    expect(matches.at(-1)?.routeId).toBe("/serbia-country");
  });

  it("matches a page for /turkey-country instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/turkey-country");

    expect(matches.at(-1)?.routeId).toBe("/turkey-country");
  });
});
