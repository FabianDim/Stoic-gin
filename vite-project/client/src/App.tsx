import "./App.css";
import { Route, Routes } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Locations from "./pages/Locations";
import ConnectToUs from "./pages/Connect";
import StoreFront from "./pages/StoreFront";
import StoicGinProductPage from "./pages/ItemPages/GinProductPage";
import Checkout from "./pages/Checkout";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/locations" element={<Locations />} />
      <Route path="/connect" element={<ConnectToUs />} />
      <Route path="/store" element={<StoreFront />} />
      <Route path="/store/gin" element={<StoicGinProductPage />} />
      <Route path="/checkout" element={<Checkout />} />
    </Routes>
  );
}

export default App;
