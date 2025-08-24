import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  children?: ReactNode;
}

export default function PageHeader({ title, children }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 pt-8 md:pt-0">
      <h1 className="text-3xl font-bold tracking-tight text-foreground mb-4 sm:mb-0">{title}</h1>
      <div className="flex items-center gap-2">
        {children}
      </div>
    </div>
  );
}
