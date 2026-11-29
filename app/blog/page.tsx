import type { Metadata } from "next";
import Link from "next/link";
import PageWrapper from "@/components/PageWrapper";
import { formatDate, getAllPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: { absolute: "Blog | Titouan Hirsch" },
  description:
    "Les articles de Titouan Hirsch, développeur web freelance : applications web, MVP et agents IA.",
  alternates: { canonical: "/blog" },
};

export default function BlogIndex() {
  const posts = getAllPosts();
  return (
    <PageWrapper>
      <main className="mx-auto w-full max-w-4xl px-4 py-16">
        <header className="mb-10">
          <p className="mb-3 text-sm opacity-65">
            <Link href="/">Accueil</Link> › Blog
          </p>
          <h1 className="text-4xl font-semibold tracking-tight">Blog</h1>
        </header>
        <div className="grid gap-4">
          {posts.map((p) => (
            <article key={p.slug} className="rounded-2xl border border-border p-5">
              <p className="mb-1 text-sm opacity-65">
                {formatDate(p.date)}
                {p.category ? ` · ${p.category}` : ""}
              </p>
              <h2 className="mb-1.5 text-xl font-bold">
                <Link href={`/blog/${p.slug}`} className="underline underline-offset-4">
                  {p.title}
                </Link>
              </h2>
              {p.description ? <p className="opacity-80">{p.description}</p> : null}
            </article>
          ))}
        </div>
      </main>
    </PageWrapper>
  );
}
