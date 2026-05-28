export type UserRole = "farmer" | "worker";

export type Profile = {
  id: string;
  full_name: string;
  role: UserRole;
  phone: string | null;
  city: string | null;
  state: string | null;
  bio: string | null;
  created_at: string;
};

export type Job = {
  id: string;
  farmer_id: string;
  title: string;
  description: string;
  city: string;
  state: string;
  start_date: string | null;
  end_date: string | null;
  wage_text: string | null;
  housing_provided: boolean;
  meals_provided: boolean;
  equipment: string | null;
  contact_method: string;
  status: "open" | "filled" | "closed";
  created_at: string;
  updated_at: string;
};

export type Application = {
  id: string;
  job_id: string;
  worker_id: string;
  message: string | null;
  worker_phone: string | null;
  worker_email: string | null;
  status: "new" | "viewed" | "contacted" | "declined";
  created_at: string;
};

export const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY",
] as const;

export type CategoryKey = "wheat" | "cattle" | "hay" | "calving" | "orchard" | "general";

export const CATEGORIES: Record<CategoryKey, { label: string; icon: string }> = {
  wheat:   { label: "Wheat / Grain",  icon: "🌾" },
  cattle:  { label: "Cattle / Ranch", icon: "🐂" },
  hay:     { label: "Hay / Forage",   icon: "🌿" },
  calving: { label: "Calving",        icon: "🐄" },
  orchard: { label: "Orchard",        icon: "🍎" },
  general: { label: "Farm hand",      icon: "🚜" },
};

export function categoryFor(job: Pick<Job, "title" | "description" | "equipment">): CategoryKey {
  const t = `${job.title} ${job.description ?? ""} ${job.equipment ?? ""}`.toLowerCase();
  if (/(combine|wheat|grain|barley|harvest)/.test(t)) return "wheat";
  if (/(cattle|ranch|cattle drive|cowboy|horse)/.test(t)) return "cattle";
  if (/(hay|swather|baler|forage|alfalfa)/.test(t)) return "hay";
  if (/(calv|cow.calf|cow\/calf)/.test(t)) return "calving";
  if (/(orchard|apple|cherry|fruit)/.test(t)) return "orchard";
  return "general";
}

export function fmtDateRange(start: string | null, end: string | null): string | null {
  if (!start && !end) return null;
  const fmt = (d: string) =>
    new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  if (start && end) return `${fmt(start)} – ${fmt(end)}`;
  if (start) return `From ${fmt(start)}`;
  if (end) return `Until ${fmt(end!)}`;
  return null;
}

export function wageHeadline(text: string | null): string | null {
  if (!text) return null;
  return text.split(/[+·]/)[0].trim();
}
