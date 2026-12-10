import { serverApi } from "@/lib/serverApi";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const body = await request.json();

  const { data, status } = await serverApi.post(`/auth/password/reset/${token}`, body);

  return NextResponse.json(data, { status });
}
