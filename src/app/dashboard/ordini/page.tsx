import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import React from "react";
import { getStoreOrders } from "@/lib/store-actions";
import { getTenantConfig } from "@/lib/taaaac-core";
import OrdersDashboardClient from "@/components/dashboard/OrdersDashboardClient";

export const dynamic = "force-dynamic";

export default async function OrdiniPage() {
  // il controllo va fatto anche qui: quello del layout da solo non ferma la lettura dei dati
  if (!(await isAdminAuthenticated())) redirect("/login");
  const [orders, tenantConfig] = await Promise.all([
    getStoreOrders(),
    getTenantConfig(),
  ]);

  return (
    <div className="space-y-6">
      <OrdersDashboardClient
        initialOrders={orders}
        storeName={tenantConfig?.theme?.brandName || "Vendoly Store"}
        storePhone={tenantConfig?.contact?.phone || ""}
      />
    </div>
  );
}
