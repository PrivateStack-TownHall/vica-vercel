import { NextResponse, type NextRequest } from "next/server";

import {
  resolveLegacyAssignmentRedirect,
  resolveLegacyLessonRedirect,
  resolveLegacyModuleRedirect,
  resolveLegacyResourceRedirect,
  resolveProgramRoute,
} from "@/lib/content-lookup";

export function proxy(request: NextRequest) {
  const segments = request.nextUrl.pathname.split("/").filter(Boolean);

  if (segments.length !== 2) {
    return NextResponse.next();
  }

  const [section, rawSlug] = segments;

  let slug: string;
  try {
    slug = decodeURIComponent(rawSlug);
  } catch {
    return NextResponse.next();
  }

  let target: string | null = null;

  if (section === "programs") {
    const resolved = resolveProgramRoute(slug);
    if (resolved.kind === "redirect") {
      target = resolved.target;
    }
  } else if (section === "modules") {
    target = resolveLegacyModuleRedirect(slug);
  } else if (section === "lessons") {
    target = resolveLegacyLessonRedirect(slug);
  } else if (section === "assignments") {
    target = resolveLegacyAssignmentRedirect(slug);
  } else if (section === "resources") {
    target = resolveLegacyResourceRedirect(slug);
  }

  if (target) {
    const url = request.nextUrl.clone();
    url.pathname = target;
    return NextResponse.redirect(url, 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/programs/:slug",
    "/modules/:slug",
    "/lessons/:slug",
    "/assignments/:slug",
    "/resources/:slug",
  ],
};
