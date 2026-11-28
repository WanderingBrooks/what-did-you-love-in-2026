import { cn } from '@/lib/utils';
import classes from './avatar.module.css';

type AvatarProps = {
  emoji: string;
  // Global bubble color class, e.g. bubble-3 or bubble-me
  colorClass: string;
  size: 'sm' | 'lg';
};

/** A person's emoji in their bubble color. */
const Avatar = ({ emoji, colorClass, size }: AvatarProps) => (
  <span
    className={cn(
      size === 'sm' ? 'text-emoji-sm' : 'text-emoji-lg',
      classes.avatar,
      classes[size],
      colorClass,
    )}
  >
    {emoji}
  </span>
);

export { Avatar };
