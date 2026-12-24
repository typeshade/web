import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import type { ReactNode } from 'react';

interface Props {
  href: string;
  label: string;
  children?: ReactNode;
}

export function ExampleCard({ href, label, children }: Props) {
  return (
    <ClickableCard href={href} label={label} padding={0} className="example-tile">
      {children}
    </ClickableCard>
  );
}
