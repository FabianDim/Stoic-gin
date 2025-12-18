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
  const handleOnHover = () => {
    setHovering(!hovering);
  };

  return (
    <Box
      sx={{
        maxWidth: 500,
        margin: "0 auto",
        overflow: "hidden",
        
      }}
      onMouseEnter={handleOnHover}
      onMouseLeave={handleOnHover}
    >
      <Fade arrows={hovering} pauseOnHover={true}>
        {slideShowImages.map((url, index) => (
          <Box
            key={index}
            sx={{
              height: 600,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",

            }}
          >
            <MouseOverZoomImage image={url}></MouseOverZoomImage>
          </Box>
        ))}
      </Fade>
    </Box>
  );
}

export default SlideShow;
