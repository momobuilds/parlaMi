import { NextResponse } from "next/server";
import { getProgress } from "@/lib/server/analytics";
import { getDefaultUser } from "@/lib/server/user";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getDefaultUser();
  const progress = await getProgress(user.id);
  return NextResponse.json(progress);
}
