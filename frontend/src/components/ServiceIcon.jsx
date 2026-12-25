import {
  Rocket,
  Code2,
  Smartphone,
  Palette,
  Workflow,
  ShieldCheck,
  Layers,
  Globe,
  Cpu,
  BarChart3,
  Zap,
  Compass,
} from 'lucide-react';

const ICON_MAP = {
  Rocket,
  Code2,
  Smartphone,
  Palette,
  Workflow,
  ShieldCheck,
  Layers,
  Globe,
  Cpu,
  BarChart3,
  Zap,
  Compass,
};

export function ServiceIcon({ name = 'Layers', className = 'h-5 w-5' }) {
  const Icon = ICON_MAP[name] || Layers;
  return <Icon className={className} strokeWidth={1.9} />;
}
