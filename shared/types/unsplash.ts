export interface UnsplashPhoto {
  id: string;

  width: number;
  height: number;

  color: string | null;
  blur_hash: string | null;

  description: string | null;
  alt_description: string | null;

  urls: {
    raw: string;
    full: string;
    regular: string;
    small: string;
    thumb: string;
  };

  links: {
    html: string;
    download: string;
    download_location: string;
  };

  user: {
    id: string;
    username: string;
    name: string;

    links: {
      html: string;
    };
  };
}

export interface UnsplashSearchResponse {
  total: number;
  total_pages: number;
  results: UnsplashPhoto[];
}

export interface Photo {
  id: string;
  url: string;
  thumbnail: string;
  alt: string;
  photographer: string;
  photographerUrl: string;
  downloadLocation: string;
  sourceUrl: string;
  width: number;
  height: number;
}
