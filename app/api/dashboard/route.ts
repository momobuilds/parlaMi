import { NextResponse } from "next/server";
import { getDashboard } from "@/lib/server/analytics";
import { getDefaultUser } from "@/lib/server/user";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getDefaultUser();
  const dashboard = await getDashboard(user.id);
  return NextResponse.json(dashboard);
}
