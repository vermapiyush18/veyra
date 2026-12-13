import { ApertureMark } from '@/components/design/Aperture';

export function PageVeil() {
  return (
    <div className="page-veil" aria-hidden="true">
      <ApertureMark className="h-14 w-14 opacity-60 md:h-16 md:w-16" />
    </div>
  );
}
