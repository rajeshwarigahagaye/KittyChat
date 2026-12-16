import Link from "next/link";

export const metadata = {
  title: "Page not found",
  description: "The page you were looking for could not be found on Kitty.",
};

export default function NotFound() {
  return (
    <section className="flex min-h-[55vh] flex-col items-center justify-center gap-4 px-4 text-center text-white">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-purple-200">404</p>
      <h1 className="text-3xl font-bold sm:text-4xl">This page wandered off</h1>
      <p className="max-w-lg text-sm text-purple-100 sm:text-base">
        The page you are looking for does not exist, may have moved, or is temporarily unavailable.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-lg bg-white px-5 py-3 font-semibold text-purple-950 transition hover:bg-purple-100"
        >
          Back to Kitty home
        </Link>
        <Link
          href="/explore"
          className="rounded-lg border border-white/40 px-5 py-3 font-semibold text-white transition hover:bg-white/10"
        >
          Explore community
        </Link>
      </div>
    </section>
  );
}
