import { NextResponse } from "next/server";

export async function DELETE(
  request: Request,
  context: any
) {
  console.log("🔥 DELETE /api/books/[id] HIT");
  console.log("🔥 CONTEXT:", context);

  return NextResponse.json({
    hit: true,
    context,
  });
}
