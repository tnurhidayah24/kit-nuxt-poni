export function getAttributionUrl(url: string): string {
  const parsedUrl = new URL(url);

  if (
    parsedUrl.protocol !== "https:" ||
    !["unsplash.com", "www.unsplash.com"].includes(parsedUrl.hostname)
  ) {
    throw new Error("Invalid Unsplash attribution URL.");
  }

  parsedUrl.searchParams.set("utm_source", "poni_studio");

  parsedUrl.searchParams.set("utm_medium", "referral");

  return parsedUrl.toString();
}
