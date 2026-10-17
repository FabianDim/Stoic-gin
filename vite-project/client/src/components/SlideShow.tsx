import { Box } from "@mui/material";
import { Fade } from "react-slideshow-image";
import "react-slideshow-image/dist/styles.css";
import MouseOverZoomImage from "./MouseOverZoomImage";
import React from "react";

interface SlideShowProps {
  slideShowImages: string[];
}

function SlideShow({ slideShowImages }: Readonly<SlideShowProps>) {
  const [hovering, setHovering] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [transitioning, setTransitioning] = React.useState(false);

  if (slideShowImages.length === 0) return null;

  return (
    <Box
      sx={{
        maxWidth: 500,
        width: "100%",
        minWidth: 0,
        margin: "0 auto",
        overflow: "hidden",
        // Keep controls available to touch and keyboard users.
        "@media (hover: hover) and (pointer: fine)": {
          "& .nav": { opacity: 0, pointerEvents: "none" },
          "&:hover .nav, &:focus-within .nav": {
            opacity: 1,
            pointerEvents: "auto",
          },
        },
        "& [aria-roledescription='slide'][aria-hidden='true']": {
          pointerEvents: "none",
        },
      }}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <Fade
        arrows={slideShowImages.length > 1}
        autoplay={slideShowImages.length > 1 && !hovering && !focused}
        pauseOnHover={false}
        duration={5000}
        transitionDuration={400}
        infinite={true}
        onStartChange={() => setTransitioning(true)}
        onChange={(_from, to) => {
          setActiveIndex(to);
          setTransitioning(false);
        }}
      >
        {slideShowImages.map((url, index) => (
          <Box
            key={`${url}-${index}`}
            sx={{
              height: 600,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",

            }}
          >
            <MouseOverZoomImage
              image={url}
              alt={`Product image ${index + 1} of ${slideShowImages.length}`}
              enabled={index === activeIndex && !transitioning}
            />
          </Box>
        ))}
      </Fade>
    </Box>
  );
}

export default SlideShow;
