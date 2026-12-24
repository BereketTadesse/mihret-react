interface MediaFrameProps {
  src: string;
  alt: string;
  /** Extra classes for the sharp image, e.g. hover effects. */
  imgClassName?: string;
  eager?: boolean;
}

/**
 * Shows a whole image without cropping it, over a soft blurred copy of itself
 * instead of black bars. The parent must be positioned and have a height.
 */
export default function MediaFrame({ src, alt, imgClassName = '', eager = false }: MediaFrameProps) {
  const loading = eager ? 'eager' : 'lazy';
  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      <img
        loading={loading}
        decoding="async"
        src={src}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full scale-125 object-cover opacity-55 blur-2xl"
      />
      <img
        loading={loading}
        decoding="async"
        src={src}
        alt={alt}
        className={`relative h-full w-full object-contain ${imgClassName}`}
      />
    </div>
  );
}
