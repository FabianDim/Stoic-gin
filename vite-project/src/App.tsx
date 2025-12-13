import "./App.css";
import { Route, Routes } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Locations from "./pages/Locations";
import ConnectToUs from "./pages/Connect";
function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/locations" element={<Locations />} />
      <Route path="/connect" element={<ConnectToUs />} />
    </Routes>
  );
}

export default App;
