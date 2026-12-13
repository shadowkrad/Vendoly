import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import React from "react";
import { getCustomers } from "@/lib/customer-actions";
import { getTenantConfig } from "@/lib/taaaac-core";
import CustomersClient from "@/components/dashboard/CustomersClient";

export const dynamic = "force-dynamic";

export default async function ClientiPage() {
  // il controllo va fatto anche qui: quello del layout da solo non ferma la lettura dei dati
  if (!(await isAdminAuthenticated())) redirect("/login");
  const [customers, tenantConfig] = await Promise.all([
    getCustomers(),
    getTenantConfig(),
  ]);

  return (
    <div className="space-y-6">
      <CustomersClient
        initialCustomers={customers}
        storeName={tenantConfig?.theme?.brandName || "Vendoly Store"}
      />
    </div>
  );
}
