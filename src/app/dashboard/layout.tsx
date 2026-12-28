import { headers as intestazioni } from "next/headers";
import { collaboratoreCorrente } from "@/lib/collaboratori";
import { paginaDelCollaboratore, PRIMA_PAGINA } from "@/lib/pagine-collaboratore";
import MenuCollaboratore from "@/components/MenuCollaboratore";
import React from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { fetchTenantConfig, resolveTenantDomain } from "@/lib/taaaac-client";
import { TenantConfigProvider } from "@/components/providers/TenantConfigProvider";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import MaintenanceBanner from "@/components/dashboard/MaintenanceBanner";
import { isAdminAuthenticated, getMaintenanceSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headersList = await headers();
  const host = headersList.get("host");
  const tenantDomain = resolveTenantDomain(host);
  const tenantConfig = await fetchTenantConfig(tenantDomain);

  const titolare = await isAdminAuthenticated();
  const collaboratore = titolare ? null : await collaboratoreCorrente();
  if (!titolare && !collaboratore) {
    const dove = (await intestazioni()).get("x-pathname") || "";
    redirect(dove.startsWith("/dashboard") ? `/login?callbackUrl=${encodeURIComponent(dove)}` : "/login");
  }
  const percorso = (await intestazioni()).get("x-pathname") || "";
  if (collaboratore && percorso && !paginaDelCollaboratore(percorso)) {
    redirect(PRIMA_PAGINA);
  }

  const userMaintenance = await getMaintenanceSession();
  const activeMaintenance = tenantConfig?.activeMaintenance;

  const showMaintenance = Boolean(userMaintenance) || Boolean(activeMaintenance);
  const maintenanceData = userMaintenance
    ? {
        adminNome: userMaintenance.adminNome,
        adminEmail: userMaintenance.adminEmail,
        motivo: userMaintenance.motivo,
        sessionId: userMaintenance.sessionId,
        canExit: true,
      }
    : activeMaintenance
    ? {
        adminNome: activeMaintenance.adminNome,
        adminEmail: activeMaintenance.adminEmail,
        motivo: activeMaintenance.motivo,
        sessionId: activeMaintenance.id,
        canExit: false,
      }
    : null;

  return (
    <TenantConfigProvider config={tenantConfig}>
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
        {showMaintenance && maintenanceData && (
          <MaintenanceBanner
            adminNome={maintenanceData.adminNome}
            adminEmail={maintenanceData.adminEmail}
            motivo={maintenanceData.motivo}
            sessionId={maintenanceData.sessionId}
            canExit={maintenanceData.canExit}
          />
        )}
        <div className="flex-1 flex flex-col lg:flex-row">
          {/* Sidebar unificata */}
          {titolare ? <DashboardSidebar /> : <MenuCollaboratore />}

          {/* Contenuto Principale con margine sinistro su desktop */}
          <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
            <main className="flex-1 p-3 pb-24 md:pb-6 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto min-w-0">
              {children}
            </main>
          </div>
        </div>
      </div>
    </TenantConfigProvider>
  );
}
