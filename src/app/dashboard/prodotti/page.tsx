import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import React from "react";
import { getStoreProducts } from "@/lib/store-actions";
import ProductsCatalogClient from "@/components/dashboard/ProductsCatalogClient";

export const dynamic = "force-dynamic";

export default async function ProdottiPage() {
  // il controllo va fatto anche qui: quello del layout da solo non ferma la lettura dei dati
  if (!(await isAdminAuthenticated())) redirect("/login");
  const products = await getStoreProducts();

  return <ProductsCatalogClient initialProducts={products} storeName="Vendoly Store" />;
}
