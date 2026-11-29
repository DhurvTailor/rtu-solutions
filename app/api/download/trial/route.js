export function POST() {
  return Response.json(
    { success: false, error: "This endpoint is retired. Open the solution to download it." },
    { status: 410, headers: { "Cache-Control": "no-store" } }
  );
}
