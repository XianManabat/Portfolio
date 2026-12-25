export type Project = {
  id: number;
  title: string;
  description: string; // short text on the project picture
  link: string; // "" = no link yet
  caseStudy: string; // long text on the case study page
};

// sample data, replaced by Supabase in task 4
export const sampleProjects: Project[] = [
  { id: 1, title: "EMBEDDED SYSTEMS", description: "Sample description.", link: "", caseStudy: "Sample case study." },
  {
    id: 2,
    title: "FLUX LABS",
    description:
      "An ESP32 device that detects soldering smoke and turns on a fan automatically. It has three modes, and you can monitor and control it from a web page.",
    link: "",
    caseStudy: "Sample case study.\n\nA blank line in the text starts a new paragraph.",
  },
  { id: 3, title: "Flux Flux Labs", description: "Sample description.", link: "", caseStudy: "Sample case study." },
];
