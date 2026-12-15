export type Category = "Website" | "Platform" | "App";
export type Status = "Live" | "Live preview" | "In build" | "Concept";

export type Project = {
  id?: string;
  slug: string;
  name: string;
  category: Category;
  status: Status;
  colour: string;
  description: string;
  tags: string[];
  url: string | null;
  screenshot_url: string | null;
  sort_order: number;
  published: boolean;
};

export const STATUS_ORDER: Record<Status, number> = {
  Live: 0,
  "Live preview": 1,
  "In build": 2,
  Concept: 3,
};

export const projectsSeed: Project[] = [
  {
    slug: "prochess-academy",
    name: "ProChess Academy",
    category: "Website",
    status: "Live",
    colour: "#0E1B3D",
    description: "Academy site built to win parents and schools.",
    tags: ["Next.js", "Tailwind", "Vercel"],
    url: null,
    screenshot_url: null,
    sort_order: 1,
    published: true,
  },
  {
    slug: "phamus-vogue",
    name: "Phamus Vogue",
    category: "Website",
    status: "Live",
    colour: "#F6F1E7",
    description: "Clothing store with product pages and an owner guide.",
    tags: ["Next.js", "Tailwind", "Vercel"],
    url: "https://phamus-vogue.vercel.app",
    screenshot_url: null,
    sort_order: 2,
    published: true,
  },
  {
    slug: "love-cottage",
    name: "Love Cottage",
    category: "Website",
    status: "Live",
    colour: "#F4C9C3",
    description: "Full revamp of an existing business site with an owner admin panel.",
    tags: ["Next.js", "Tailwind", "Admin panel", "Vercel"],
    url: "https://love-cottage.vercel.app",
    screenshot_url: null,
    sort_order: 3,
    published: true,
  },
  {
    slug: "udalla-global-concepts",
    name: "Udalla Global Concepts (Incora)",
    category: "Platform",
    status: "Live preview",
    colour: "#0F4C5C",
    description: "Business registration platform across several countries.",
    tags: ["Next.js", "Admin panel", "Vercel"],
    url: "https://incora-six.vercel.app",
    screenshot_url: null,
    sort_order: 4,
    published: true,
  },
  {
    slug: "uyi-anam-nkwa",
    name: "Uyi Anam Nkwa",
    category: "Website",
    status: "In build",
    colour: "#4B1F6F",
    description: "Bead-making brand site with product uploads and a 3D hero.",
    tags: ["Next.js", "Tailwind", "Admin panel", "3D"],
    url: null,
    screenshot_url: null,
    sort_order: 5,
    published: true,
  },
  {
    slug: "pronexus",
    name: "Pronexus",
    category: "Website",
    status: "In build",
    colour: "#1B3A8A",
    description: "Premium construction company site.",
    tags: ["Next.js", "Tailwind", "Vercel"],
    url: null,
    screenshot_url: null,
    sort_order: 6,
    published: true,
  },
  {
    slug: "propoint-transport",
    name: "Propoint Transport",
    category: "Website",
    status: "In build",
    colour: "#0C0C0E",
    description: "Premium executive transportation site.",
    tags: ["Next.js", "Tailwind", "Vercel"],
    url: null,
    screenshot_url: null,
    sort_order: 7,
    published: true,
  },
  {
    slug: "chessstream-africa",
    name: "ChessStream Africa",
    category: "Platform",
    status: "In build",
    colour: "#FF6A13",
    description: "Live broadcasting platform for African tournaments on the Lichess API.",
    tags: ["Lichess API", "Next.js", "Vercel"],
    url: null,
    screenshot_url: null,
    sort_order: 8,
    published: true,
  },
  {
    slug: "openings-endgames-trainer",
    name: "Openings and Endgames Trainer",
    category: "App",
    status: "In build",
    colour: "#1F4D3A",
    description: "Training app with paid access through Opay.",
    tags: ["Opay"],
    url: null,
    screenshot_url: null,
    sort_order: 9,
    published: true,
  },
  {
    slug: "morningmail",
    name: "MorningMail",
    category: "App",
    status: "In build",
    colour: "#FFC59B",
    description: "Python and FastAPI app that sends AI-drafted morning emails on a schedule.",
    tags: ["Python", "FastAPI"],
    url: null,
    screenshot_url: null,
    sort_order: 10,
    published: true,
  },
  {
    slug: "photographer-portfolio",
    name: "Photographer Portfolio",
    category: "Website",
    status: "Concept",
    colour: "#111111",
    description: "Booking site that syncs new photos from Instagram.",
    tags: ["Booking"],
    url: null,
    screenshot_url: null,
    sort_order: 11,
    published: true,
  },
  {
    slug: "bumpa-alternative",
    name: "Bumpa Alternative",
    category: "Platform",
    status: "Concept",
    colour: "#FF4D4D",
    description: "Business website and sales platform for Nigerian owners.",
    tags: ["E-commerce", "Next.js", "Admin panel"],
    url: null,
    screenshot_url: null,
    sort_order: 12,
    published: true,
  },
];

export function sortProjects(list: Project[]): Project[] {
  return [...list].sort((a, b) => {
    if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
    return STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
  });
}
