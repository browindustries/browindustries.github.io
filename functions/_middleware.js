export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === "www.browindustries.dev") {
    url.hostname = "browindustries.dev";
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
