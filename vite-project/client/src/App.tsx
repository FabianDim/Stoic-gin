import "./App.css";
import { Route, Routes } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Locations from "./pages/Locations";
import ConnectToUs from "./pages/Connect";
import StoreFront from "./pages/StoreFront";
import StoicGinProductPage from "./pages/ItemPages/GinProductPage";
import Checkout from "./pages/Checkout";
import OrderSuccessPage from "./pages/OrderSuccessPage";
import OrderFailurePage from "./pages/OrderFailurePage";
import SilverMuse from "./pages/SilverMuse";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/locations" element={<Locations />} />
      <Route path="/connect" element={<ConnectToUs />} />
      <Route path="/silver-muse" element={<SilverMuse />} />
      <Route path="/silver-muse/archives/:archive" element={<SilverMuse />} />
      <Route path="/silver-muse/category/all" element={<SilverMuse />} />
      <Route path="/silver-muse/:slug" element={<SilverMuse />} />
      <Route path="/store" element={<StoreFront />} />
      <Route path="/store/gin" element={<StoicGinProductPage />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/order/success" element={<OrderSuccessPage />} />
      <Route path="/order/failure" element={<OrderFailurePage />} />
    </Routes>
  );
}

export default App;
