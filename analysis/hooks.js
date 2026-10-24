export async function resolve(specifier, context, next) {
  if ('psr7-js' === specifier && !context.parentURL?.endsWith('/psr7-shim.js')) {
    return next(new URL('./psr7-shim.js', import.meta.url).href, context);
  }
  return next(specifier, context);
}
