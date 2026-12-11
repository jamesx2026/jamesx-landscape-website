// Landscape site Worker.
//
// Wrangler "Workers Static Assets" serves matching assets without invoking
// this Worker, but an unmatched path DOES land here. Previously the Worker
// called env.ASSETS.fetch() with no error handling, so every unknown path
// threw and Cloudflare returned "error code: 1101" with HTTP 500 - including
// /robots.txt and /sitemap.xml. Crawlers saw a server error instead of a
// clean 404.
//
// Now: a miss returns the branded 404.html with a real 404 status.
const NOT_FOUND_BODY = "Not Found";

export default {
  async fetch(request, env, ctx) {
    try {
      const res = await env.ASSETS.fetch(request);
      if (res.status !== 404) return res;
      return await with404(request, env);
    } catch (err) {
      return await with404(request, env);
    }
  },
};

async function with404(request, env) {
  try {
    const page = await env.ASSETS.fetch(new Request(new URL("/404.html", request.url)));
    if (page && page.status === 200) {
      const headers = new Headers(page.headers);
      headers.set("content-type", "text/html; charset=utf-8");
      headers.set("cache-control", "no-cache");
      return new Response(page.body, { status: 404, headers });
    }
  } catch (err) {
    // fall through to the plain-text response
  }
  return new Response(NOT_FOUND_BODY, {
    status: 404,
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
