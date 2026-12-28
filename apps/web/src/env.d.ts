interface ImportMetaEnv {
  /** True on the sample site, which mixes the real majors with made-up samples */
  readonly SAMPLES: boolean;
}

/** The 290 majors, with the details that scripts in the browser need. Made by integrations/catalog.mjs. */
declare module 'virtual:catalog' {
  export interface CatalogMajor {
    id: string;
    name: string;
    nameInSentence: string;
    field: string;
    interestTypes: string[];
    mathLevel: number;
    description: string;
    /** The short one, for the test's lenses */
    testDescription: string;
    inTheTest: boolean;
    federalCodes?: 'none' | { codes2020: string[] };
    usuallyOfferedWithin?: string[];
    /** In the newest year */
    graduates?: number;
    /** It has a published guide */
    hasGuide: boolean;
    /** The guide's hand-picked related majors */
    picked?: { major: string; reason: string }[];
  }
  const catalog: CatalogMajor[];
  export default catalog;
}

/** The address of each photo's crop, by its Unsplash ID. Photos waiting for approval aren't in it. */
declare module 'virtual:photo-files' {
  const files: Record<string, string>;
  export default files;
}
