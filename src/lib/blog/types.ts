export interface BlogAuthor {
  name: string;
  role: string;
  avatar: string;
}

export interface BlogImage {
  url: string;
  altText: string;
  caption?: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  updatedAt?: string;
  readingTime: string;
  featured: boolean;
  coverImage: BlogImage;
  author: BlogAuthor;
  tags: string[];
  relatedProductHandles: string[];
  content: {
    leadParagraph: string;
    sections: {
      heading?: string;
      subheading?: string;
      body: string[];
      quote?: {
        text: string;
        author?: string;
      };
      specBox?: {
        title: string;
        specs: { label: string; value: string }[];
      };
      image?: BlogImage;
    }[];
    conclusion?: string;
  };
  seo: {
    title: string;
    description: string;
  };
}

