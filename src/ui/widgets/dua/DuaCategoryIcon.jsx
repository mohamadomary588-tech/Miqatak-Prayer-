import {
  BookOpen,
  BookOpenCheck,
  Heart,
  MoonStar,
  Plane,
  Sun,
} from "lucide-react";

export function DuaCategoryIcon({ iconKey, className = "h-5 w-5" }) {
  switch (iconKey) {
    case "quran":
      return <BookOpen aria-hidden="true" className={className} />;
    case "ramadan":
      return <MoonStar aria-hidden="true" className={className} />;
    case "travel":
      return <Plane aria-hidden="true" className={className} />;
    case "friday":
      return <Sun aria-hidden="true" className={className} />;
    case "healing":
      return <Heart aria-hidden="true" className={className} />;
    default:
      return <BookOpenCheck aria-hidden="true" className={className} />;
  }
}
