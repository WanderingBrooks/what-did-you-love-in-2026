import Link from 'next/link';
import { cn } from '@/lib/utils';
import classes from './button.module.css';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

/** The accent-colored primary button. */
const Button = ({ className, type = 'button', ...props }: ButtonProps) => (
  <button
    type={type}
    className={cn('text-emphasis', classes.button, className)}
    {...props}
  />
);

type ButtonLinkProps = React.ComponentProps<typeof Link>;

/** A link that looks like the primary button. */
const ButtonLink = ({ className, ...props }: ButtonLinkProps) => (
  <Link className={cn('text-emphasis', classes.button, className)} {...props} />
);

export { Button, ButtonLink };
