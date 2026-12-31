import type { NextRequest } from "next/server";
import { getDesignPhoto } from "@/server/designs";

export async function GET(request: NextRequest, { params }: RouteContext<"/api/designs/[id]/photo">) {
  const query = request.nextUrl.searchParams;
  // Only these two sizes, so nobody can make the server resize without end.
  const size = query.get("small") === "1" ? 500 : query.get("print") === "1" ? 800 : null;
  const result = await getDesignPhoto((await params).id, size);
  if (result.status !== 200) return new Response(null, { status: result.status, headers: { "Cache-Control": "no-store" } });
  return new Response(result.photo, {
    headers: { "Content-Type": result.photo.type, "Cache-Control": "private, max-age=3600" },
  });
}
