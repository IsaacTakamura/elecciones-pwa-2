import { Routes, Route, Link } from 'react-router-dom';
import Index from '../../pages/index/index';


export function Router() {
  return (
    <>
      <main>
        <Routes>
          {/* Root path - render the same Index page at / */}
          <Route path="/" element={<Index />} />
          <Route path="/index" element={<Index />} />
        </Routes>
      </main>
    </>
  );
}