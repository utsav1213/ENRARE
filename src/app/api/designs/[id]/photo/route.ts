import { getDesignPhoto } from "@/server/designs";

export async function GET(_request: Request, { params }: RouteContext<"/api/designs/[id]/photo">) {
  const result = await getDesignPhoto((await params).id);
  if (result.status !== 200) return new Response(null, { status: result.status, headers: { "Cache-Control": "no-store" } });
  return new Response(result.photo, {
    headers: { "Content-Type": result.photo.type, "Cache-Control": "private, max-age=3600" },
  });
}
