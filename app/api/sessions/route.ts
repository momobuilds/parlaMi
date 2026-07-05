import { NextResponse } from "next/server";
import { ensureTodaySession } from "@/lib/server/session-generator";
import { getDefaultUser } from "@/lib/server/user";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getDefaultUser();
  const session = await ensureTodaySession(user.id);
  return NextResponse.json(session);
}
