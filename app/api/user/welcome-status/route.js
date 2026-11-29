export function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  return Response.json({ enabled: false, isNew: false }, { headers });
}
