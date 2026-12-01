import { Box } from "@mui/material";
import { useEffect, useRef, type PointerEvent } from "react";

interface MouseOverZoomImageProps {
  image: string;
  alt?: string;
  enabled?: boolean;
}
function MouseOverZoomImage({
  image,
  alt = "Product image",
  enabled = true,
}: Readonly<MouseOverZoomImageProps>) {
  const viewportRef = useRef<HTMLDivElement>(null);

  const resetZoom = () => {
    viewportRef.current?.style.removeProperty("--zoom-scale");
    viewportRef.current?.style.removeProperty("--zoom-origin");
  };

  useEffect(() => {
    // A hidden slide must not retain its zoom when it is shown again.
    resetZoom();
    window.addEventListener("blur", resetZoom);
    return () => window.removeEventListener("blur", resetZoom);
  }, [image, enabled]);

  const updateZoom = (event: PointerEvent<HTMLDivElement>) => {
    if (!enabled || event.pointerType !== "mouse") {
      resetZoom();
      return;
    }

    // Measure the stationary viewport, never the transformed image.
    const viewport = event.currentTarget;
    const rect = viewport.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100));
    viewport.style.setProperty("--zoom-origin", `${x}% ${y}%`);
    viewport.style.setProperty("--zoom-scale", "1.5");
  };

  return (
    <Box
      ref={viewportRef}
      onPointerEnter={updateZoom}
      onPointerMove={updateZoom}
      onPointerLeave={resetZoom}
      onPointerCancel={resetZoom}
      sx={{
        width: "100%",
        height: "100%",
        overflow: "hidden",
      }}
    >
      <Box
        component="img"
        src={image}
        alt={alt}
        draggable={false}
        sx={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          display: "block",
          pointerEvents: "none",
          userSelect: "none",
          transition: "transform .2s ease-out",
          transformOrigin: "var(--zoom-origin, 50% 50%)",
          transform: "scale(var(--zoom-scale, 1))",
          "@media (prefers-reduced-motion: reduce)": { transition: "none" },
        }}
      />
    </Box>
  );
}

export default MouseOverZoomImage;
