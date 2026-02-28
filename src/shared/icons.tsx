import {
  Home,
  Stethoscope,
  LayoutList,
  Play,
  Sparkles,
  Settings,
  Bot,
  PenTool,
  Code,
  Library,
  Palette,
  Globe,
  Diamond,
  BookOpen,
  KeyRound,
  Rocket,
  Loader2,
  CheckCircle2,
  ShieldCheck,
  PartyPopper,
  Lock,
  ChevronLeft,
  ChevronRight,
  ChevronRight as ChevronRightSmall,
  Check,
  GripVertical,
  ExternalLink,
  AlertTriangle,
  Folder,
  Bookmark,
  Search,
  Calendar,
  Trophy,
  BarChart3,
  Languages,
  Map,
  Copy,
  Ruler,
  Package,
  Ghost,
  ArrowRight,
  Pencil,
  Trash2,
  FolderPlus,
  type LucideProps,
} from 'lucide-react';
import type { FC } from 'react';

/** Icon name → Lucide component mapping */
const iconMap: Record<string, FC<LucideProps>> = {
  // Nav
  home: Home,
  stethoscope: Stethoscope,
  'layout-list': LayoutList,
  play: Play,
  sparkles: Sparkles,
  settings: Settings,

  // Persona
  bot: Bot,
  'pen-tool': PenTool,
  code: Code,
  library: Library,
  palette: Palette,
  globe: Globe,
  diamond: Diamond,

  // Hero / page icons
  'book-open': BookOpen,
  'key-round': KeyRound,
  rocket: Rocket,
  loader: Loader2,
  'check-circle': CheckCircle2,
  'shield-check': ShieldCheck,
  'party-popper': PartyPopper,
  lock: Lock,

  // Navigation
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'chevron-right-small': ChevronRightSmall,
  check: Check,
  'grip-vertical': GripVertical,
  'external-link': ExternalLink,
  'alert-triangle': AlertTriangle,

  // Tree
  folder: Folder,
  bookmark: Bookmark,

  // Misc
  search: Search,
  calendar: Calendar,
  trophy: Trophy,
  'bar-chart': BarChart3,
  languages: Languages,
  map: Map,
  copy: Copy,
  ruler: Ruler,
  package: Package,
  ghost: Ghost,
  'arrow-right': ArrowRight,
  pencil: Pencil,
  trash: Trash2,
  'folder-plus': FolderPlus,
};

interface IconProps extends LucideProps {
  name: string;
}

/** Render a Lucide icon by name string. Falls back to Sparkles if not found. */
export function Icon({ name, ...props }: IconProps) {
  const Component = iconMap[name] ?? Sparkles;
  return <Component {...props} />;
}

// Re-export commonly used icons for direct import
export {
  Home,
  Stethoscope,
  LayoutList,
  Play,
  Sparkles,
  Settings,
  Bot,
  PenTool,
  Code,
  Library,
  Palette,
  Globe,
  Diamond,
  BookOpen,
  KeyRound,
  Rocket,
  Loader2,
  CheckCircle2,
  ShieldCheck,
  PartyPopper,
  Lock,
  ChevronLeft,
  ChevronRight,
  Check,
  GripVertical,
  ExternalLink,
  AlertTriangle,
  Folder,
  Bookmark,
  Search,
  Calendar,
  Trophy,
  BarChart3,
  Languages,
  Map as MapIcon,
  Copy as CopyIcon,
  Ruler,
  Package,
  Ghost,
  ArrowRight,
  Pencil,
  Trash2,
  FolderPlus,
};
