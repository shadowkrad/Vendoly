"use server";

import { puoOperare } from "@/lib/accesso";// Le funzioni di un file "use server" sono richiamabili da internet da chiunque: il controllo
// dell'accesso va fatto DENTRO ciascuna. Qui stanno le sole usate dal gestionale nel browser.
import { isAdminAuthenticated } from "@/lib/auth";
import * as store from "@/lib/store-actions";
import * as customer from "@/lib/customer-actions";

async function soloOperativo() {
  if (!(await puoOperare())) throw new Error("Accesso non autorizzato");
}
async function soloTitolare() {
  if (!(await isAdminAuthenticated())) throw new Error("Accesso non autorizzato");
}

export async function createProduct(...args: Parameters<typeof store.createProduct>) {
  await soloTitolare();
  return store.createProduct(...args);
}

export async function deleteChannelListing(...args: Parameters<typeof store.deleteChannelListing>) {
  await soloTitolare();
  return store.deleteChannelListing(...args);
}

export async function deleteProduct(...args: Parameters<typeof store.deleteProduct>) {
  await soloTitolare();
  return store.deleteProduct(...args);
}

export async function getStoreProducts(...args: Parameters<typeof store.getStoreProducts>) {
  await soloOperativo();
  return store.getStoreProducts(...args);
}

export async function markListingAsSold(...args: Parameters<typeof store.markListingAsSold>) {
  await soloTitolare();
  return store.markListingAsSold(...args);
}

export async function recordMarketplaceSale(...args: Parameters<typeof store.recordMarketplaceSale>) {
  await soloOperativo();
  return store.recordMarketplaceSale(...args);
}

export async function toggleProductMarketplaceSync(...args: Parameters<typeof store.toggleProductMarketplaceSync>) {
  await soloTitolare();
  return store.toggleProductMarketplaceSync(...args);
}

export async function toggleProductReservation(...args: Parameters<typeof store.toggleProductReservation>) {
  await soloTitolare();
  return store.toggleProductReservation(...args);
}

export async function updateOrderStatus(...args: Parameters<typeof store.updateOrderStatus>) {
  await soloOperativo();
  return store.updateOrderStatus(...args);
}

export async function updateProduct(...args: Parameters<typeof store.updateProduct>) {
  await soloTitolare();
  return store.updateProduct(...args);
}

export async function updateProductStock(...args: Parameters<typeof store.updateProductStock>) {
  await soloTitolare();
  return store.updateProductStock(...args);
}

export async function upsertChannelListing(...args: Parameters<typeof store.upsertChannelListing>) {
  await soloTitolare();
  return store.upsertChannelListing(...args);
}

export async function createCustomer(...args: Parameters<typeof customer.createCustomer>) {
  await soloTitolare();
  return customer.createCustomer(...args);
}

export async function deleteCustomer(...args: Parameters<typeof customer.deleteCustomer>) {
  await soloTitolare();
  return customer.deleteCustomer(...args);
}
