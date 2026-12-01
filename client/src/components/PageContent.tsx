import { Box } from "@mui/material";
interface PageContentProps {
  children: React.ReactNode;
}
function PageContent({ children }: Readonly<PageContentProps>) {
  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: 1280,
        mx: "auto", // centers it
        display: "flex",
        flexDirection: "column",
      }}
    >
      {children}
    </Box>
  );
}

export default PageContent;
