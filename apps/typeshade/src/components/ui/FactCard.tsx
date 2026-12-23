import { Card } from '@astryxdesign/core/Card';
import type { ReactNode } from 'react';

export function FactCard({ children }: { children?: ReactNode }) {
  return (
    <Card variant="muted" padding={4} height="100%">
      {children}
    </Card>
  );
}
