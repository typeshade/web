import { Button } from '@astryxdesign/core/Button';

interface Props {
  href: string;
  label: string;
  variant?: 'primary' | 'secondary';
}

export function LinkButton({ href, label, variant = 'secondary' }: Props) {
  return <Button className="ui-button" href={href} label={label} variant={variant} size="lg" />;
}
