import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import type { BlogContent } from "@/lib/blog-posts";
import { getStoryPosts } from "@/lib/stories";
import affiliateCampaigns from "@/lib/affiliate-campaigns.json";
import { FinalCta } from "@/components/final-cta";

const ALL_BLOG_POSTS = getStoryPosts();

export function generateStaticParams() {
  return ALL_BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = ALL_BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return {};

  const title = post.seoTitle ?? `${post.title} | Behind The Print`;
  const description = post.metaDescription ?? post.excerpt;

  return {
    title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    keywords: post.tags,
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: post.image ? [{ url: post.image, alt: post.imageAlt ?? post.title }] : undefined,
    },
    openGraph: {
      title,
      description,
      url: `/blog/${post.slug}`,
      images: post.image
        ? [{ url: post.image, alt: post.imageAlt ?? post.title }]
        : undefined,
    },
  };
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function renderInlineLinks(text: string) {
  return text.split(/(\[[^\]]+\]\(https?:\/\/[^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={`strong-${index}`}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={`em-${index}`}>{part.slice(1, -1)}</em>;
    }
    const match = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (!match) return part;

    return (
      <a
        key={`${match[2]}-${index}`}
        href={match[2]}
        target="_blank"
        rel="noreferrer"
        className="font-medium text-[var(--accent)] underline decoration-white/20 underline-offset-4 transition hover:decoration-[var(--accent)]"
      >
        {match[1]}
      </a>
    );
  });
}

function renderParagraph(paragraph: BlogContent, key: number) {
  if (typeof paragraph !== "string") {
    const portrait = paragraph.height > paragraph.width;

    if (paragraph.type === "video") {
      return (
        <figure key={key} className="my-10">
          <video
            src={paragraph.src}
            poster={paragraph.poster}
            title={paragraph.title}
            width={paragraph.width}
            height={paragraph.height}
            controls
            muted
            playsInline
            preload="metadata"
            className={
              portrait
                ? "mx-auto h-auto max-h-[75vh] w-auto max-w-full rounded-lg bg-black"
                : "h-auto w-full rounded-lg bg-black"
            }
          />
          {(paragraph.caption || paragraph.credit) && (
            <figcaption className="mt-3 text-sm text-white/50">
              {paragraph.caption && <span className="block">{paragraph.caption}</span>}
              {paragraph.credit && (
                <span className="mt-1 block text-xs text-white/35">{paragraph.credit}</span>
              )}
            </figcaption>
          )}
        </figure>
      );
    }

    return (
      <figure key={key} className="my-10">
        <Image
          src={paragraph.src}
          alt={paragraph.alt}
          width={paragraph.width}
          height={paragraph.height}
          unoptimized={paragraph.unoptimized}
          className={
            portrait
              ? "mx-auto h-auto max-h-[75vh] w-auto max-w-full rounded-lg"
              : "h-auto w-full rounded-lg"
          }
          sizes="(min-width: 768px) 672px, calc(100vw - 48px)"
        />
        {(paragraph.caption || paragraph.credit) && (
          <figcaption className="mt-3 text-sm text-white/50">
            {paragraph.caption && <span className="block">{paragraph.caption}</span>}
            {paragraph.credit && (
              <span className="mt-1 block text-xs text-white/35">{paragraph.credit}</span>
            )}
          </figcaption>
        )}
      </figure>
    );
  }

  if (paragraph === "Fit 2 Capture | Fit 2 Curate | Fit 2 Print") {
    return <p key={key} className="text-left font-medium text-[var(--accent)]">{paragraph}</p>;
  }

  if (paragraph.startsWith("## ")) {
    return (
      <h2 key={key} className="blog-subhead">
        {renderInlineLinks(paragraph.slice(3))}
      </h2>
    );
  }

  if (paragraph.startsWith(">>> ")) {
    return (
      <p key={key} className="blog-pull blog-pull--mixed-case !ml-0 !mr-0">
        {renderInlineLinks(paragraph.slice(4))}
      </p>
    );
  }

  if (paragraph.startsWith(">> ")) {
    return (
      <p key={key} className="blog-pull blog-pull--mixed-case">
        {renderInlineLinks(paragraph.slice(3))}
      </p>
    );
  }

  if (paragraph.startsWith("> ")) {
    return (
      <p key={key} className="blog-pull">
        {renderInlineLinks(paragraph.slice(2))}
      </p>
    );
  }

  return <p key={key}>{renderInlineLinks(paragraph)}</p>;
}

export default async function BlogPost({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = ALL_BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) notFound();
  const reblumCampaign = post.affiliate?.showCta
    ? affiliateCampaigns.campaigns.find((campaign) => campaign.id === post.affiliate?.campaignId)
    : undefined;

  return (
    <main className="px-6 pb-24 pt-36">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/blog"
          className="mb-10 inline-flex items-center gap-2 text-sm uppercase tracking-widest text-white/50 transition hover:text-[var(--accent)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Behind The Print
        </Link>

        <p className="section-label mb-4">{formatDate(post.date)}</p>
        <h1 className="hero-heading mb-10 text-4xl text-white md:text-5xl">{post.title}</h1>

        {reblumCampaign && (
          <section className="my-10 rounded-lg border border-white/15 p-6" aria-label="Try Reblum">
            <h2 className="text-2xl font-semibold text-white">Get Reblum</h2>
            <p className="mt-3 text-white/70">Try it free for 7 days, no credit card required. See the current offer directly at Reblum.</p>
            <p className="mt-3 text-white/70">Current offer: {reblumCampaign.offer.promotion.discount}. Confirm current terms at Reblum.</p>
            <a href={reblumCampaign.partner.affiliateLink} rel="sponsored"
              className="mt-5 inline-flex rounded-md bg-[var(--accent)] px-6 py-3 font-semibold text-black">
              Get Reblum
            </a>
            <p className="mt-4 text-sm text-white/60">{reblumCampaign.partner.disclosureText}</p>
          </section>
        )}

        {post.image && (
          <figure className="mb-10">
            {post.imageWidth && post.imageHeight ? (
              <Image
                src={post.image}
                alt={post.imageAlt ?? post.title}
                width={post.imageWidth}
                height={post.imageHeight}
                unoptimized={post.imageUnoptimized}
                className="h-auto w-full rounded-lg"
                priority
                sizes="(min-width: 768px) 672px, calc(100vw - 48px)"
              />
            ) : (
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg md:aspect-[16/10]">
                <Image
                  src={post.image}
                  alt={post.imageAlt ?? post.title}
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            )}
            {(post.imageCaption || post.imageCredit) && (
              <figcaption className="mt-3 text-sm text-white/50">
                {post.imageCaption && <span className="block">{post.imageCaption}</span>}
                {post.imageCredit && (
                  <span className="mt-1 block text-xs text-white/35">{post.imageCredit}</span>
                )}
              </figcaption>
            )}
          </figure>
        )}

        <div className="space-y-6 text-base leading-relaxed text-white/70 md:text-lg">
          {post.content.map((paragraph, i) => renderParagraph(paragraph, i))}
        </div>

        {post.tags && (
          <div className="mt-12 flex flex-wrap gap-2 border-t border-white/10 pt-8">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/15 px-3 py-1 text-xs uppercase tracking-wide text-white/50"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {!reblumCampaign && <FinalCta />}
    </main>
  );
}
