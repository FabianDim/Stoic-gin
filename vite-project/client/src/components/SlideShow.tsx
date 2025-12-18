import { Box } from "@mui/material";
import { Fade } from "react-slideshow-image";
import "react-slideshow-image/dist/styles.css";
import MouseOverZoomImage from "./MouseOverZoomImage";

interface SlideShowProps {
  slideShowImages: string[];
}

function SlideShow({ slideShowImages }: Readonly<SlideShowProps>) {
  return (
    <Box
      sx={{
        maxWidth: 500,
        margin: "0 auto",
      }}
    >
      <Fade>
        {slideShowImages.map((url, index) => (
          <Box
            key={index}
            sx={{
              height: 600,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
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
