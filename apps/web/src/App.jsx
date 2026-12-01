import { HashRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ComingSoonPage from './pages/ComingSoonPage.jsx';
import IngredientsPage from './pages/IngredientsPage.jsx';

// HashRouter, because the desktop app loads index.html from a file where
// normal paths would not resolve.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<IngredientsPage />} />
          <Route
            path="count"
            element={
              <ComingSoonPage title="Count" message="Count the fridge, freezer and dry store from your phone." />
            }
          />
          <Route
            path="deliveries"
            element={<ComingSoonPage title="Deliveries" message="Log what arrives, with expiry dates for fish." />}
          />
          <Route
            path="waste"
            element={<ComingSoonPage title="Waste" message="Record what was thrown away and why." />}
          />
          <Route path="*" element={<ComingSoonPage title="Not found" message="This page does not exist." />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
