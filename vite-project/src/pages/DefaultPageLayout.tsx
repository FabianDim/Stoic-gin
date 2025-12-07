import Banner from "@/components/Banner";
import { AppBar, Box } from "@mui/material";
interface DefaultLayoutProps {
  children: React.ReactNode;
}
function DefaultLayout({ children }: Readonly<DefaultLayoutProps>) {
  return (
    <Box sx={{ minHeight: "100vh" }}>
      <Banner></Banner>
      {children}
    </Box>
  );
}
export default DefaultLayout;
