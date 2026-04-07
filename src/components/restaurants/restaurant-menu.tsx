import { MenuItemRow, type MenuItemForRestaurantMenu } from "@/components/cart/menu-item-row";
import type { CartRestaurantContext } from "@/components/cart/add-to-cart-dialog";
import { cn } from "@/lib/utils";

type Category = {
  id: string;
  name: string;
  slug: string;
  menuItems: MenuItemForRestaurantMenu[];
};

type Props = {
  restaurant: CartRestaurantContext;
  categories: Category[];
};

export function RestaurantMenu({ restaurant, categories }: Props) {
  if (!categories.length) {
    return (
      <div className="rounded-xl border border-dashed bg-muted/30 px-6 py-12 text-center text-sm text-muted-foreground">
        No menu categories yet.
      </div>
    );
  }

  return (
    <div className="lg:grid lg:grid-cols-[200px_1fr] lg:gap-10">
      <nav
        className={cn(
          "mb-8 hidden lg:block",
          "sticky top-24 h-fit max-h-[calc(100vh-8rem)] space-y-1 overflow-y-auto text-sm"
        )}
        aria-label="Menu categories"
      >
        <p className="mb-2 font-semibold text-foreground">Jump to</p>
        {categories.map((cat) => (
          <a
            key={cat.id}
            href={`#menu-${cat.slug}`}
            className="block rounded-md px-2 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {cat.name}
          </a>
        ))}
      </nav>
      <div className="space-y-12">
        {categories.map((cat) => (
          <section key={cat.id} id={`menu-${cat.slug}`} className="scroll-mt-28">
            <h2 className="border-b pb-2 text-xl font-semibold tracking-tight">{cat.name}</h2>
            {cat.menuItems.length === 0 ?
              <p className="mt-4 text-sm text-muted-foreground">No items in this category.</p>
            : <ul className="mt-4 space-y-3">
                {cat.menuItems.map((item) => (
                  <li key={item.id}>
                    <MenuItemRow restaurant={restaurant} item={item} />
                  </li>
                ))}
              </ul>
            }
          </section>
        ))}
      </div>
    </div>
  );
}
