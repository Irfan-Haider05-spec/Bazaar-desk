"use client";
import Link from "next/link";
import { useState } from "react";
import { Failed, Pager, Table } from "@/components/ui";
import { useApi } from "@/lib/client";
import { rupees } from "@/lib/format";

interface Product { id: number; name: string; sku: string; price: number; stock: number; image_url: string | null }

export default function ProductsPage() {
  const [search, setSearch] = useState(""), [page, setPage] = useState(1);
  const { data, error } = useApi<{ data: Product[]; total: number; limit: number }>(`/api/products?page=${page}&search=${encodeURIComponent(search)}`);
  return (
    <>
      <div className="row between"><h1>Products</h1><Link className="button" href="/products/new">Add a product</Link></div>
      <input type="search" aria-label="Search products" placeholder="Search products" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      <Failed message={error} />
      {data && (
        <>
          <Table head={["Picture", "Name", "SKU", "Price", "Stock"]} empty={!data.data.length}>
            {data.data.map((p) => (
              <tr key={p.id}>
                <td><img src={p.image_url ?? "/product.svg"} width={36} height={36} /></td>
                <td><Link href={`/products/${p.id}`}>{p.name}</Link></td><td>{p.sku}</td><td>{rupees(p.price)}</td><td>{p.stock}</td>
              </tr>
            ))}
          </Table>
          <Pager page={page} limit={data.limit} total={data.total} onPage={setPage} />
        </>
      )}
    </>
  );
}
