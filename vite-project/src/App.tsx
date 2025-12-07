import "./App.css";
import { Route, Routes } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Locations from "./pages/Locations";
function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/locations" element={<Locations />} />
    </Routes>
  );
}

export default App;
