
export interface BlogSection {
  heading: string;
  content: string;
}

export interface Reference {
  url: string;
  title: string;
}

export interface GeneratedBlog {
  title: string;
  subtitle: string;
  sections: BlogSection[];
  imagePrompts: string[]; // List of prompts for image generation
  references?: Reference[]; // External links for grounding/SEO
}

export interface BlogImage {
  url: string;
  alt: string;
}

export type GenerationStatus = 'idle' | 'writing' | 'illustrating' | 'complete' | 'error';
