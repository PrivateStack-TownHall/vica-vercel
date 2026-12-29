import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="text-center">
        <h1 className="mb-2 text-6xl font-bold text-slate-900">404</h1>

        <p className="mb-6 text-slate-500">Page not found.</p>

        <Link href="/" className="rounded-xl bg-slate-900 px-4 py-2 text-white">
          Back Home
        </Link>
      </div>
    </div>
  );
}
