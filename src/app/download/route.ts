import { NextRequest } from "next/server";

import {
  sanitizeDownloadFilename,
  validateDownloadUrl,
} from "@/lib/download-security";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const url = searchParams.get("url");

  if (!url) {
    return Response.json(
      {
        message: "Download URL required",
      },
      {
        status: 400,
      },
    );
  }

  const validatedUrl = validateDownloadUrl(url);

  if (!validatedUrl) {
    return Response.json(
      {
        message: "Download URL is not allowed",
      },
      {
        status: 403,
      },
    );
  }

  let response: Response;
  try {
    response = await fetch(validatedUrl.toString());
  } catch {
    return Response.json(
      {
        message: "Failed to fetch file from upstream",
      },
      {
        status: 502,
      },
    );
  }

  if (!response.ok) {
    return Response.json(
      {
        message: "Failed to download file",
      },
      {
        status: response.status === 404 ? 404 : 502,
      },
    );
  }

  const fileName = sanitizeDownloadFilename(validatedUrl);

  return new Response(response.body, {
    headers: {
      "Content-Type":
        response.headers.get("content-type") || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
