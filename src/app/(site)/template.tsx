import { PageVeil } from '@/components/design/PageVeil';

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageVeil />
      {children}
    </>
  );
}
