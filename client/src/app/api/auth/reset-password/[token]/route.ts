import { serverApi } from "@/lib/serverApi";
import { clearRefreshCookie } from "@/utils/cookies";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const body = await request.json();

  const { data, status, ok } = await serverApi.post(`/auth/password/reset/${token}`, body);

  if (ok) {
    await clearRefreshCookie();
  }

  return NextResponse.json(data, { status });
}
