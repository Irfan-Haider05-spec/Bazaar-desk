"use server";
import { revalidatePath } from "next/cache";
import { query } from "@/lib/db";

export async function removeCoupon(id: number) {
  await query("delete from coupons where id = $1", [id]);
  revalidatePath("/coupons");
}
