import { formatPrice, pluralize } from "@/lib/format";
import type { MenuItem } from "@/lib/restaurants";

function DietMark({ isVeg }: { isVeg: boolean }) {
  return (
    <span
      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border ${
        isVeg ? "border-rating-text" : "border-accent"
      }`}
      aria-hidden="true"
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isVeg ? "bg-rating-text" : "bg-accent"
        }`}
      />
    </span>
  );
}

type MenuSectionProps = {
  menu: MenuItem[];
};

/**
 * Server-rendered menu, grouped by the category the kitchen wrote. Grouping
 * order follows the seed order, so a restaurant's own menu order is preserved
 * instead of being alphabetised behind its back.
 */
export function MenuSection({ menu }: MenuSectionProps) {
  const groups = new Map<string, MenuItem[]>();

  for (const item of menu) {
    const items = groups.get(item.category) ?? [];
    items.push(item);
    groups.set(item.category, items);
  }

  return (
    <section aria-labelledby="menu-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="menu-heading" className="font-display text-h2 text-ink">
          Menu
        </h2>
        {menu.length > 0 && (
          <p className="text-small text-muted">
            {pluralize(menu.length, "item")} · prices in rupees
          </p>
        )}
      </div>

      {menu.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-line bg-surface px-6 py-10 text-center text-small text-muted">
          The menu is being updated. Check back soon.
        </p>
      ) : (
        <div className="mt-5 space-y-8">
          {[...groups.entries()].map(([category, items]) => (
            <div key={category}>
              <h3 className="text-label font-semibold uppercase tracking-[0.12em] text-muted">
                {category}
              </h3>
              <ul className="mt-2 divide-y divide-line border-t border-line">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-6 py-4"
                  >
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-medium text-ink">
                        <DietMark isVeg={item.isVeg} />
                        <span>
                          <span className="sr-only">
                            {item.isVeg ? "Vegetarian: " : "Non-vegetarian: "}
                          </span>
                          {item.name}
                        </span>
                      </p>
                      {item.description && (
                        <p className="mt-1 text-small leading-relaxed text-muted">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <p className="shrink-0 text-small font-semibold tabular-nums text-ink">
                      {formatPrice(item.price)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
