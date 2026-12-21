import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-semibold">Not found</h1>
      <p className="text-sm text-zinc-500">
        The page or todo you are looking for does not exist.
      </p>
      <Link href="/todos" className={buttonClasses("secondary")}>
        Back to todos
      </Link>
    </main>
  );
}
