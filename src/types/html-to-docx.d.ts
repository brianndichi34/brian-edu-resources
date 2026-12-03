declare module "html-to-docx" {
  type DocumentOptions = {
    orientation?: "portrait" | "landscape";
    pageSize?: { width?: number; height?: number };
    margins?: { top?: number; right?: number; bottom?: number; left?: number; header?: number; footer?: number; gutter?: number };
    title?: string;
    subject?: string;
    creator?: string;
    keywords?: string[];
    description?: string;
    lastModifiedBy?: string;
    revision?: number;
    createdAt?: Date;
    modifiedAt?: Date;
    headerType?: "default" | "first" | "even";
    header?: boolean;
    footerType?: "default" | "first" | "even";
    footer?: boolean;
    font?: string;
    fontSize?: number;
    table?: { row?: { cantSplit?: boolean } };
    pageNumber?: boolean;
    skipFirstHeaderFooter?: boolean;
    lang?: string;
  };

  export default function htmlToDocx(
    html: string,
    header?: string,
    options?: DocumentOptions,
    footer?: string,
  ): Promise<Buffer>;
}
