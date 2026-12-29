export type ResourceType =
  | "md"
  | "pdf"
  | "ppt"
  | "pptx"
  | "zip"
  | "png"
  | "jpg"
  | "jpeg"
  | "docx"
  | "doc"
  | "xlsx"
  | "xls"
  | "figma"
  | "starter-project"
  | (string & {});

export interface Resource {
  id: string;
  slug: string;

  title: string;
  description: string;

  type: ResourceType;

  size: string;

  programSlug: string;
  moduleSlug: string;

  programTitle?: string;
  moduleTitle?: string;

  githubPath: string;

  downloadUrl?: string;

  createdAt: string;
  updatedAt: string;
}
