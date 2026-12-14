import { redirect } from "next/navigation";
import { haSessioneConfigurazione, isAdminAuthenticated } from "@/lib/auth";
import ConfiguraSicurezza from "./ConfiguraSicurezza";

export const dynamic = "force-dynamic";

export default async function Pagina() {
  if (await isAdminAuthenticated()) redirect("/admin");
  if (!(await haSessioneConfigurazione())) redirect("/login");
  return <ConfiguraSicurezza />;
}
