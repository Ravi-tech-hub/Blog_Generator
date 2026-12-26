import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import Sidebar from "./components/Sidebar";

import Dashboard from "./pages/Dashboard";
import CreateBlog from "./pages/CreateBlog";
import BlogWorkspace from "./pages/BlogWorkspace";


function AppLayout() {
  return (
    <div className="flex min-h-screen bg-[#09090B]">

      <div className="sticky top-0 hidden h-screen shrink-0 md:block">
        <Sidebar />
      </div>

      <main className="min-w-0 flex-1 px-5 py-7 md:px-9 md:py-9">
        <div className="page-container">

          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/create" element={<CreateBlog />} />
            <Route
              path="/blog/:threadId"
              element={<BlogWorkspace />}
            />
          </Routes>

        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}