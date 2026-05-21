import { useEffect } from "react";
import AppRoutes from "./routes/AppRoutes.jsx";
import { initMemberMockData } from "./utils/storage";

function App() {
  useEffect(() => {
    initMemberMockData();
  }, []);

  return <AppRoutes />;
}

export default App;
