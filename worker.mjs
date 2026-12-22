const canonicalHost = "valentyna-rokun.com";

// Mirror the public HTML routes listed in sitemap.xml. Avoid redirects for
// unknown paths and assets: these must still be handled by the asset binding.
const pagePaths = [
  "/", "/services/", "/services/individual/", "/services/teen/",
  "/services/couple/", "/services/family/", "/services/zhinoche-kolo/",
  "/glossary/", "/glossary/tryvoha/", "/glossary/panichna-ataka/", "/glossary/depresyvnyi-stan/", "/glossary/emotsiine-vyhorannia/", "/glossary/osobysti-mezhi/", "/glossary/samootsinka/", "/glossary/emotsiina-rehuliatsiia/", "/glossary/simeinyi-konflikt/", "/glossary/separatsiia-pidlitka/", "/glossary/pozytyvna-psykhoterapiia/", "/assets/pro-samootsinku/"
];
// Standalone previews support the same redirects but stay out of the sitemap.
const previewPaths = ["/pro-psykholohichni-kordony/"];
const canonicalPaths = new Map([...pagePaths, ...previewPaths].flatMap((path) => [
  [path + "index.html", path],
  ...(path === "/" ? [] : [[path.slice(0, -1), path]])
]));

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isCanonicalHost = url.hostname === canonicalHost;
    const mustRedirectHost = url.hostname === "www." + canonicalHost ||
        (isCanonicalHost && url.protocol === "http:");
    const canonicalPath = (isCanonicalHost || mustRedirectHost) &&
        canonicalPaths.get(url.pathname);

    if (mustRedirectHost || canonicalPath) {
      url.protocol = "https:";
      url.host = canonicalHost;
      url.port = "";
      if (canonicalPath) url.pathname = canonicalPath;
      // Keep existing permanent origin redirects; make same-origin HTML
      // aliases permanent too, rather than Cloudflare's default 307.
      return Response.redirect(url.href, mustRedirectHost ? 301 : 308);
    }

    const asset = await env.ASSETS.fetch(request);
    if (url.hostname.endsWith(".workers.dev")) {
      const preview = new Response(asset.body, asset);
      preview.headers.set("X-Robots-Tag", "noindex");
      return preview;
    }
    return asset;
  }
};
