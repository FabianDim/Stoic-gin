import { Box, Typography } from "@mui/material";
import { motion, type Transition } from "framer-motion";
import { useState } from "react";

interface GalleryProps {
  title: string;
  body: string;
  image: string;
  transition1?: boolean;
  transition2?: boolean;
}

function Gallery(props: Readonly<GalleryProps>) {
  const { title, body, image, transition1, transition2 } = props;
  let animation;
  if (transition1) {
    animation = {
      initial: { opacity: 0 },
      whileInView: { opacity: 1 },
      transition: { duration: 1, delay: 1, easeOut: "easOut" },
      viewport: { once: true },
    };
  } else if (transition2) {
    animation = {
      initial: { x: -100 },
      whileInView: { x: 0 },
      transition: { duration: 1, delay: 1 },
      viewport: { once: true },
    };
  } else {
    animation = {
      initial: { x: -100, y: 50 },
      whileInView: { x: 0, y: 0 },
      transition: { duration: 1, delay: 1, ease: "easOut" },
      viewport: { once: true },
    };
  }
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        marginTop: "40px",
        marginBottom: "40px",
        paddingBottom: "40px",
        boxShadow: "0 2px grey",
      }}
    >
      <Box
        sx={{
          display: "flex",
          gap: 20,
          alignItems: "center",
          justifyItems: "center",
        }}
        flexDirection={{ xs: "column", md: "row" }}
      >
        <motion.div
          initial={animation.initial}
          whileInView={animation.whileInView}
          transition={animation.transition as Transition}
          viewport={animation.viewport}
        >
          <Box
            component="img"
            src={image}
            alt="GalleryImage"
            sx={{ borderRadius: "20px" }}
          />
        </motion.div>
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            flexDirection: "column",
          }}
        >
          <Typography
            variant="h3"
            sx={{ paddingBottom: "40px", alignSelf: "center" }}
          >
            {title}
          </Typography>
          <Typography>
            {body.split("\n").map((line, index) => (
              <span key={index}>
                {line}
                <br />
                <br />
              </span>
            ))}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
export default Gallery;
