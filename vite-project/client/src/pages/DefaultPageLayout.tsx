import Banner from "@/components/Banner";
import { Box } from "@mui/material";
import "react-slideshow-image/dist/styles.css";
interface DefaultLayoutProps {
  children: React.ReactNode;
}
function DefaultLayout({ children }: Readonly<DefaultLayoutProps>) {
  return (
    <Box sx={{ minHeight: "100vh" }}>
      <Banner></Banner>
      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "stretch",
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
export default DefaultLayout;
