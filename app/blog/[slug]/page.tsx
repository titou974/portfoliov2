import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageWrapper from "@/components/PageWrapper";
import { SITE_URL, formatDate, getAllPosts, getPost } from "@/lib/blog";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

function fallbackDescription(html: string): string {
  const m = html.match(/<p[^>]*>([\s\S]*?)<\/p>/);
  const text = (m ? m[1] : "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  return text.length > 155 ? text.slice(0, 154).trimEnd() + "…" : text;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  const description = post.description || fallbackDescription(post.html);
  return {
    title: { absolute: post.title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description,
      publishedTime: post.date,
      modifiedTime: post.updated || post.date,
      ...(post.image ? { images: [{ url: post.image }] } : {}),
    },
  };
}

export default async function BlogPost({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const authorName = post.author || "Titouan Hirsch";
  const url = `${SITE_URL}/blog/${post.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description || fallbackDescription(post.html),
    ...(post.image ? { image: post.image } : {}),
    datePublished: post.date,
    dateModified: post.updated || post.date,
    inLanguage: "fr-FR",
    author: { "@type": "Person", name: authorName },
    publisher: { "@type": "Organization", name: "Titouan Hirsch", url: SITE_URL },
    mainEntityOfPage: url,
  };

  return (
    <PageWrapper>
      <main className="mx-auto w-full max-w-3xl px-4 py-16">
        <article>
          <h1 className="mb-3 text-4xl font-semibold tracking-tight">{post.title}</h1>
          <p className="mb-8 text-sm opacity-65">
            <time dateTime={post.date}>{formatDate(post.date)}</time> · {authorName}
          </p>
          {post.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.image}
              alt={post.imageAlt || post.title}
              className="mb-8 aspect-video w-full rounded-2xl object-cover"
              fetchPriority="high"
            />
          ) : null}
          <div dangerouslySetInnerHTML={{ __html: post.html }} />
        </article>
        <p className="mt-12">
          <Link href="/blog" className="font-semibold underline underline-offset-4">
            Tous les articles
          </Link>
        </p>
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </PageWrapper>
  );
}
