import {
  FileText,
  Wrench,
  Search,
  Sparkles,
  Code2,
  Image as ImageIcon,
  Calculator,
  ArrowRightLeft,
  QrCode,
  ScanLine,
  Barcode,
  CaseSensitive,
  ListFilter,
  GitCompare,
  Braces,
  Binary,
  KeyRound,
  ShieldCheck,
  Hash,
  Minimize2,
  Maximize2,
  Crop,
  Files,
  Scissors,
  FileOutput,
  FileUp,
} from 'lucide-react';

interface ToolIconProps {
  name: string;
  className?: string;
}

const ICON_MAP = {
  'file-text': FileText,
  wrench: Wrench,
  search: Search,
  sparkles: Sparkles,
  code: Code2,
  image: ImageIcon,
  calculator: Calculator,
  convert: ArrowRightLeft,
  'qr-code': QrCode,
  scan: ScanLine,
  barcode: Barcode,
  type: CaseSensitive,
  'list-filter': ListFilter,
  diff: GitCompare,
  braces: Braces,
  binary: Binary,
  'key-round': KeyRound,
  shield: ShieldCheck,
  hash: Hash,
  minimize: Minimize2,
  maximize: Maximize2,
  crop: Crop,
  files: Files,
  scissors: Scissors,
  'file-output': FileOutput,
  'file-up': FileUp,
} as const;

export default function ToolIcon({ name, className = 'w-5 h-5' }: ToolIconProps) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] ?? Wrench;
  return <Icon className={className} aria-hidden="true" />;
}
