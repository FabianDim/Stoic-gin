import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import DefaultLayout from "./DefaultPageLayout";
import ShareButtons from "@/components/blog/ShareButtons";
import { archiveLabel, archivePath, musePosts, postDate, postParagraphs, silverMuse } from "@/content/silverMuse";
import type { MusePost } from "@/content/silverMuse";
import "./SilverMuse.css";

function PostImage({ post }: { post: MusePost }) {
  return <img className="muse-post-image" src={post.image} alt={post.imageAlt ?? post.title}
    loading="lazy" decoding="async" style={{ maxWidth: post.imageWidth }} />;
}

function BlogPost({ post }: { post: MusePost }) {
  const paragraphs = postParagraphs(post);
  const layout = post.layout ?? "image-above";

  return (
    <article className="muse-post" aria-labelledby={`title-${post.slug}`}>
      <header className="muse-post-header">
        <h2 id={`title-${post.slug}`}><Link to={`/silver-muse/${post.slug}`}>{post.title}</Link></h2>
        <time dateTime={post.date}>{postDate(post.date)}</time>
      </header>
      <div className={`muse-copy muse-copy--${layout}${post.inset ? " muse-copy--inset" : ""}`}>
        {layout === "image-above" && <PostImage post={post} />}
        {post.subtitle && <h3 className="muse-subtitle">{post.subtitle}</h3>}
        {layout === "image-left" ? <>
          <div className="muse-intro">
            <PostImage post={post} />
            {paragraphs[0] && <p>{paragraphs[0]}</p>}
          </div>
          {paragraphs.slice(1).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </> : (
          <div className="muse-body">
            {paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>
        )}
        {layout === "image-below" && <PostImage post={post} />}
      </div>
      <ShareButtons post={post} />
    </article>
  );
}

export default function SilverMuse() {
  const { slug, archive } = useParams<{ slug?: string; archive?: string }>();
  const selectedPost = slug ? musePosts.find(post => post.slug === slug) : undefined;
  const posts = slug ? (selectedPost ? [selectedPost] : [])
    : archive ? musePosts.filter(post => archivePath(post.date).endsWith(`/${archive}`)) : musePosts;
  const archives = [...new Map(musePosts.map(post => [post.date.slice(0, 7), post.date])).values()];
  const heading = slug ? selectedPost?.title ?? "Post not found"
    : archive ? (posts.length ? archiveLabel(posts[0].date) : "Archive not found") : "";

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${heading ? `${heading} | ` : ""}Silver Muse | Stoic Spirits`;
    return () => { document.title = previousTitle; };
  }, [heading]);

  return (
    <DefaultLayout>
      <main className="silver-muse">
        <section className="muse-hero" aria-labelledby="muse-page-title"
          style={{ backgroundImage: `url("${silverMuse.heroImage}")` }}>
          <h1 id="muse-page-title">{silverMuse.title}</h1>
        </section>
        <div className="muse-columns">
          <div className="muse-articles">
            {(slug || archive) && <nav className="muse-breadcrumb" aria-label="Blog navigation">
              <Link to="/silver-muse">← All posts</Link><span aria-hidden="true"> / </span><span>{heading}</span>
            </nav>}
            {posts.length ? posts.map(post => <BlogPost key={post.slug} post={post} />) : (
              <section className="muse-empty"><h2>{heading}</h2><p>We couldn’t find that page. Explore the Silver Muse archive instead.</p>
                <Link to="/silver-muse">View all posts</Link></section>
            )}
          </div>
          <aside className="muse-sidebar" aria-label="About Silver Muse and archives">
            <div className="muse-sidebar-inner">
              <img className="muse-author-image" src={silverMuse.author.image} alt={silverMuse.author.imageAlt}
                width="566" height="800" loading="lazy" />
              <section className="muse-author">
                <h2>{silverMuse.author.name}</h2>
                <p>{silverMuse.author.bio.map(line => <span key={line}>{line}</span>)}</p>
              </section>
              <nav className="muse-archives" aria-label="Blog archives">
                <h2>Archives</h2>
                <ul>{archives.map(date => <li key={date}>
                  <Link to={archivePath(date)} aria-current={archivePath(date).endsWith(`/${archive}`) ? "page" : undefined}>
                    {archiveLabel(date)}
                  </Link>
                </li>)}</ul>
              </nav>
              <nav className="muse-categories" aria-label="Blog categories">
                <h2>Categories</h2>
                <Link to="/silver-muse/category/all">All</Link>
              </nav>
            </div>
          </aside>
        </div>
      </main>
    </DefaultLayout>
  );
}
