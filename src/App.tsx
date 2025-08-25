import { Suspense } from "react";
import { useRoutes, Routes, Route } from "react-router-dom";
import Home from "./components/home";
import StockApp from "./components/StockApp";
import LoginPage from "./components/LoginPage";
import DiscoveryPage from "./components/DiscoveryPage";
import routes from "tempo-routes";

function App() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/stocks" element={<StockApp />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/discovery" element={<DiscoveryPage />} />
        </Routes>
        {import.meta.env.VITE_TEMPO === "true" && useRoutes(routes)}
      </>
    </Suspense>
  );
}

export default App;
