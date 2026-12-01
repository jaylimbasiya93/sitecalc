import {
  Box,
  Compass,
  Droplets,
  Grid,
  Home,
  Layers,
  Mountain,
  Paintbrush,
  Trees,
  Wrench,
  Zap,
} from "lucide-react";

export function CategoryIcon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  switch (name) {
    case "Box":
      return <Box className={className} />;
    case "Layers":
      return <Layers className={className} />;
    case "Mountain":
      return <Mountain className={className} />;
    case "Grid":
      return <Grid className={className} />;
    case "Paintbrush":
      return <Paintbrush className={className} />;
    case "Home":
      return <Home className={className} />;
    case "Wrench":
      return <Wrench className={className} />;
    case "Trees":
      return <Trees className={className} />;
    case "Zap":
      return <Zap className={className} />;
    case "Droplets":
      return <Droplets className={className} />;
    case "Compass":
    default:
      return <Compass className={className} />;
  }
}
