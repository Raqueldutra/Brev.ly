import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Home } from '@/pages/Home/Home';
import { Redirect } from '@/pages/Redirect/Redirect';
import { NotFound } from '@/pages/NotFound/NotFound';

export function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/404" element={<NotFound />} />
        <Route path="/:shortUrl" element={<Redirect />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
