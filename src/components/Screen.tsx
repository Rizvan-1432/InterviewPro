import type { ReactNode } from 'react';

type ScreenProps = {
  children: ReactNode;
  tone?: 'default' | 'subtle';
};

export function Screen({ children, tone = 'default' }: ScreenProps) {
  return (
    <div className={tone === 'subtle' ? 'screen screen--subtle' : 'screen'}>
      <div className="screen__atmosphere" aria-hidden="true" />
      {children}
    </div>
  );
}