import {
  ChevronDown,
  FileText,
  Heart,
  MapPin,
  MessageCircleMore,
  Play,
  Star,
} from 'lucide-react';
import { Host } from './game/sprites';

const icons = {
  down: ChevronDown,
  document: FileText,
  heart: Heart,
  flag: MapPin,
  bubble: MessageCircleMore,
  play: Play,
  star: Star,
};
export function Mark({ name }: { name: keyof typeof icons | 'face' }) {
  if (name === 'face')
    return (
      <span className="emblem emblem-face" aria-hidden="true">
        <Host />
      </span>
    );
  const Icon = icons[name];
  const filled = name === 'heart' || name === 'play' || name === 'star';
  return (
    <Icon
      className={'emblem emblem-' + name}
      fill={filled ? 'currentColor' : 'none'}
      strokeWidth={2.35}
      aria-hidden="true"
    />
  );
}
