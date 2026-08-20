import { notFound } from "next/navigation";
import { createClient } from "@orderly/database/server";
import { resolveStoreBySlug } from "@orderly/database/store-context";
import { StoreHeader } from "@/features/catalogue/store-header";
import { CategoryFilter } from "@/features/catalogue/category-filter";
import { ProductCard, type ProductCardData } from "@/features/catalogue/product-card";

interface StorePageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ category?: string }>;
}

export default async function StorePage({ params, searchParams }: StorePageProps) {
  const { slug } = await params;
  const { category } = await searchParams;
  const supabase = await createClient();

  const store = await resolveStoreBySlug(supabase, slug);
  if (!store) notFound();

  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase.from("categories").select("id, name").eq("store_id", store.id).order("name"),
    supabase
      .from("products")
      .select("id, name, description, photo_url, price_pesewas, stock_quantity, category_id")
      .eq("store_id", store.id)
      .eq("status", "active")
      .order("name"),
  ]);

  const allProducts = products ?? [];
  const filteredProducts = category ? allProducts.filter((p) => p.category_id === category) : allProducts;

  const groups: { categoryName: string; items: ProductCardData[] }[] = category
    ? [{ categoryName: (categories ?? []).find((c) => c.id === category)?.name ?? "Products", items: filteredProducts }]
    : [
        ...(categories ?? []).map((cat) => ({
          categoryName: cat.name,
          items: allProducts.filter((p) => p.category_id === cat.id),
        })),
        { categoryName: "Other", items: allProducts.filter((p) => !p.category_id) },
      ].filter((group) => group.items.length > 0);

  return (
    <div className="min-h-screen bg-zinc-50">
      <StoreHeader store={store} />
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6">
        <CategoryFilter categories={categories ?? []} />

        {groups.length === 0 ? (
          <p className="py-16 text-center text-sm text-zinc-400">No products available right now — check back soon.</p>
        ) : (
          groups.map((group) => (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" key={group.categoryName}>
              <h2 className="col-span-full text-sm font-semibold uppercase tracking-wide text-zinc-500">
                {group.categoryName}
              </h2>
              {group.items.map((product) => (
                <ProductCard key={product.id} storeSlug={slug} product={product} />
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
