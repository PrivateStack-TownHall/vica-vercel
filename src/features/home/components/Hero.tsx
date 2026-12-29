import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ROUTES } from "@/constants/routes";

export default function Hero() {
  return (
    <Card className="bg-vica-gradient py-3">
      <CardContent className="px-5 py-1">
        <Badge className="mb-2 bg-white px-2.5 py-0.5 text-xs font-semibold text-[#0d1b2a]">
          VICA - Learning Portal
        </Badge>

        <h1 className="mb-1 text-xl font-bold tracking-tight text-blue-300 md:text-2xl">
          Build. Code. Grow.
        </h1>

        <p className="max-w-3xl text-sm text-white/90">
          Explore structured learning paths, lessons, assignments, and resources
          designed for modern software developers.
        </p>

        <div className="mt-4">
          <Button
            asChild
            size="sm"
            className="rounded-md bg-white px-3 text-[#0d1b2a] hover:bg-[#0d1b2a] hover:text-white"
          >
            <Link href={ROUTES.PROGRAMS}>Browse Programs</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
