import fs from "node:fs";
import path from "node:path";

export const SITE_URL = "https://titouanhirsch.com";
const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export type Post = {
  slug: string;
  title: string;
  description: string | null;
  date: string;
  updated: string | null;
  image: string | null;
  imageAlt: string | null;
  author: string | null;
  category: string | null;
  html: string;
};

function parseValue(raw: string): string {
  const v = raw.trim();
  if (v.startsWith('"')) {
    try {
      return JSON.parse(v);
    } catch {
      return v.slice(1, v.endsWith('"') ? -1 : undefined);
    }
  }
  if (v.startsWith("'") && v.endsWith("'") && v.length >= 2) {
    return v.slice(1, -1).replace(/''/g, "'");
  }
  return v;
}

function parseFile(slug: string, source: string): Post | null {
  const text = source.replace(/^﻿/, "").replace(/\r\n/g, "\n");
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return null;
  const data: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i <= 0 || /^\s/.test(line)) continue;
    data[line.slice(0, i).trim()] = parseValue(line.slice(i + 1));
  }
  if (!data.title) return null;
  const clean = (k: string) => (data[k] ? data[k] : null);
  return {
    slug,
    title: data.title,
    description: clean("description"),
    date: data.date || data.updated || new Date(0).toISOString(),
    updated: clean("updated"),
    image: clean("image"),
    imageAlt: clean("imageAlt"),
    author: clean("author"),
    category: clean("category"),
    html: m[2],
  };
}

export function getAllPosts(): Post[] {
  let files: string[] = [];
  try {
    files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith(".html"));
  } catch {
    return [];
  }
  const posts: Post[] = [];
  for (const f of files) {
    const slug = f.replace(/\.html$/, "");
    const post = parseFile(slug, fs.readFileSync(path.join(BLOG_DIR, f), "utf8"));
    if (post) posts.push(post);
  }
  return posts.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}

export function getPost(slug: string): Post | null {
  if (!/^[a-z0-9][a-z0-9-]*$/i.test(slug)) return null;
  try {
    const source = fs.readFileSync(path.join(BLOG_DIR, `${slug}.html`), "utf8");
    return parseFile(slug, source);
  } catch {
    return null;
  }
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
