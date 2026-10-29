export default {
  async fetch(request, env, ctx) {
    try {
      return await env.ASSETS.fetch(request);
    } catch (err) {
      // A missing asset must look like a clean 404 to crawlers, never a 500.
      // Cloudflare error 1101 (Worker threw) used to be returned for every
      // unknown path, including /robots.txt and /sitemap.xml.
      return new Response("Not Found", {
        status: 404,
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }
  }
};
