import { useState } from "react";
import FacebookIcon from "@mui/icons-material/Facebook";
import XIcon from "@mui/icons-material/X";
import PinterestIcon from "@mui/icons-material/Pinterest";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import type { MusePost } from "@/content/silverMuse";

export default function ShareButtons({ post }: { post: MusePost }) {
  const [copyStatus, setCopyStatus] = useState("");
  const url = new URL(`/silver-muse/${post.slug}`, window.location.origin).href;
  const encodedUrl = encodeURIComponent(url);
  const title = encodeURIComponent(post.title);
  const image = encodeURIComponent(new URL(post.image, window.location.origin).href);
  const links = [
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, Icon: FacebookIcon },
    { name: "X", href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${title}`, Icon: XIcon },
    { name: "Pinterest", href: `https://www.pinterest.com/pin/create/button/?url=${encodedUrl}&media=${image}&description=${title}`, Icon: PinterestIcon },
    { name: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}`, Icon: WhatsAppIcon },
    { name: "Email", href: `mailto:?subject=${title}&body=${encodeURIComponent(`${post.title}\n\n${url}`)}`, Icon: EmailOutlinedIcon },
  ];

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopyStatus("Link copied");
    } catch {
      setCopyStatus("Copy this link:");
    }
  }

  return (
    <div className="muse-share" role="group" aria-label={`Share ${post.title}`}>
      <span className="muse-share-label">Share</span>
      {links.map(({ name, href, Icon }) => (
        <a key={name} href={href} target={name === "Email" ? undefined : "_blank"}
          rel="noopener noreferrer" aria-label={`Share ${post.title} on ${name}`} title={name}>
          <Icon fontSize="inherit" />
        </a>
      ))}
      <button type="button" onClick={copyLink} aria-label={`Copy link to ${post.title}`} title="Copy link">
        <ContentCopyIcon fontSize="inherit" />
      </button>
      <span className="muse-share-status" role="status">{copyStatus}</span>
      {copyStatus === "Copy this link:" && (
        <input className="muse-copy-url" aria-label={`Link to ${post.title}`} readOnly value={url}
          onFocus={event => event.currentTarget.select()} />
      )}
    </div>
  );
}
