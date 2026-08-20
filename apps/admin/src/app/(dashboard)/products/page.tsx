import { getRequestSupabaseClient, getCurrentStoreId } from "@/lib/request-context";
import { ProductTable } from "@/features/products/product-table";
import { AddProductButton } from "@/features/products/add-product-button";
import { ProductFilters } from "@/features/products/product-filters";
import { Pagination } from "@/features/products/pagination";

const PAGE_SIZE = 20;

interface ProductsPageProps {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const supabase = await getRequestSupabaseClient();
  const storeId = await getCurrentStoreId();

  let query = supabase
    .from("products")
    .select(
      "id, name, description, category_id, supplier_id, photo_url, price_pesewas, cost_price_pesewas, stock_quantity, low_stock_threshold, status",
      { count: "exact" }
    )
    .eq("store_id", storeId!);

  if (params.q) query = query.ilike("name", `%${params.q}%`);
  if (params.status) query = query.eq("status", params.status as "active" | "draft" | "archived");

  const from = (page - 1) * PAGE_SIZE;
  const { data: products, count } = await query.order("name").range(from, from + PAGE_SIZE - 1);

  const [{ data: categories }, { data: suppliers }] = await Promise.all([
    supabase.from("categories").select("id, name").eq("store_id", storeId!).order("name"),
    supabase.from("suppliers").select("id, name").eq("store_id", storeId!).order("name"),
  ]);

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Products</h1>
          <p className="text-sm text-slate-500">Manage your product list, set prices, and keep stock updated for every preorder or import item.</p>
        </div>
        <AddProductButton storeId={storeId!} categories={categories ?? []} suppliers={suppliers ?? []} />
      </div>
      <ProductFilters />
      <ProductTable
        products={products ?? []}
        storeId={storeId!}
        categories={categories ?? []}
        suppliers={suppliers ?? []}
      />
      <Pagination page={page} pageSize={PAGE_SIZE} total={count ?? 0} searchParams={params} />
    </div>
  );
}
