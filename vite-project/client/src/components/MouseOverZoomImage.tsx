import { Box } from "@mui/material";
import { useState } from "react";

interface MouseOverZoomImageProps {
  image: string;
}
function MouseOverZoomImage({ image }: Readonly<MouseOverZoomImageProps>) {
  const [zoomTranform, setZoomTranform] = useState(1);
  const [origin, setOrigin] = useState("50% 50%");

  const handleMouseMove = (e: React.MouseEvent<HTMLImageElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setOrigin(`${x}px ${y}px`);
  };

  const handleImageEnter = () => {
    setZoomTranform(1.5);
    console.log("Image entered");
  };

  return (
    <Box
      component="img"
      src={image}
      onMouseEnter={handleImageEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        setZoomTranform(1);
        setOrigin("50% 50%");
      }}
      sx={{
        transition: "transform .2s",
        transformOrigin: origin,
        transform: `scale(${zoomTranform})`,
        maxWidth: "100%",
        maxHeight: "100%",
        objectFit: "contain",
        display: "block",
      }}
    ></Box>
  );
}

export default MouseOverZoomImage;
