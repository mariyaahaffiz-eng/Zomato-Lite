type StarsProps = {
  rating: number;
  className?: string;
};

/**
 * Purely visual: turns a rating the backend already computed into stars.
 * No averaging, no sorting, no arithmetic.
 */
export function Stars({ rating, className = "" }: StarsProps) {
  return (
    <span
      className={`inline-flex items-center gap-[3px] ${className}`}
      aria-label={`${rating} out of 5 stars`}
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
