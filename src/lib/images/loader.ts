export default function cloudflareLoader({ src, width, quality }) {
  const params = [`width=${width}`];
  if (quality) {
    params.push(`quality=${quality}`);
  }
  const paramsString = params.join(",");
  
  // Remove leading slash from src to prevent double slashes in URL
  const cleanSrc = src.startsWith('/') ? src.slice(1) : src;
  
  return `/cdn-cgi/image/${paramsString}/${cleanSrc}`;
}
