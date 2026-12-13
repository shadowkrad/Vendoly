// Come si leggono e si creano i clienti in Vendoly per la richiesta della tessera.
import { prisma } from "@/lib/db";
import { sendNotificationMail } from "./taaaac-mailer";


export async function elencoClienti(): Promise<{ id: string; email: string | null; telefono: string | null }[]> {
  const righe = await prisma.customer.findMany({ select: { id: true, email: true, phone: true } });
  return righe.map((r) => ({ id: r.id, email: r.email, telefono: r.phone }));
}

export async function leggiCliente(id: string): Promise<{ nome: string; email: string | null } | null> {
  const c = await prisma.customer.findUnique({ where: { id }, select: { firstName: true, email: true } });
  return c && { nome: c.firstName || "", email: c.email };
}

export async function creaCliente(d: { nome: string; cognome: string; email: string; telefono: string; promozioni: boolean }): Promise<string> {
  return (await prisma.customer.create({ data: { firstName: d.nome, lastName: d.cognome, phone: d.telefono, email: d.email, marketingConsent: d.promozioni }, select: { id: true } })).id;
}

export async function togliToken(id: string): Promise<void> {
  await prisma.customer.update({ where: { id }, data: { loyaltyToken: null } });
}

export async function nomeAttivita(): Promise<string> {
  return (await prisma.tenantLocalCache.findUnique({ where: { id: "singleton" } }).catch(() => null))?.brandName || "la nostra attività";
}

export async function inviaEmail(to: string, subject: string, html: string, senderName: string): Promise<boolean> {
  return (await sendNotificationMail({ to, subject, html, senderName })).success;
}

export async function leggiToken(id: string): Promise<string | null> {
  return (await prisma.customer.findUnique({ where: { id }, select: { loyaltyToken: true } }))?.loyaltyToken ?? null;
}
