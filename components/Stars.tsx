type StarsProps = {
  rating: number;
  className?: string;
  /**
   * The stars normally repeat a number already printed beside them, so they are
   * hidden from screen readers. Pass a label only where the stars alone carry
   * the rating. A plain `aria-label` on a span is invalid ARIA; a label needs
   * `role="img"` to be announced.
   */
  label?: string;
};

/**
 * Purely visual: turns a rating the backend already computed into stars.
 * No averaging, no sorting, no arithmetic.
 */
export function Stars({ rating, className = "", label }: StarsProps) {
  return (
    <span
      className={`inline-flex items-center gap-[3px] ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={`h-[15px] w-[15px] ${
            star <= rating ? "fill-accent" : "fill-line"
          }`}
        >
          <path d="M12 2.6l2.9 5.9 6.5 1-4.7 4.6 1.1 6.4-5.8-3-5.8 3 1.1-6.4L2.6 9.5l6.5-1L12 2.6z" />
        </svg>
      ))}
    </span>
  );
}
