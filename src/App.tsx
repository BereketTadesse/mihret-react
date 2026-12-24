import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ReactLenis } from 'lenis/react';
import Layout from './components/Layout';
import { ThemeProvider } from './components/ThemeProvider';
import PageTransition from './components/PageTransition';
import ScrollToTop from './components/ScrollToTop';
import SiteContentProvider from './content/SiteContentProvider';
import Home from './pages/Home';
import Services from './pages/Services';
import Portfolio from './pages/Portfolio';
import ProjectDetail from './pages/ProjectDetail';
import About from './pages/About';
import Contact from './pages/Contact';

const AdminApp = lazy(() => import('./admin/AdminApp'));

function PublicSite() {
  return (
    <MotionConfig reducedMotion="user">
      <ReactLenis root options={{ lerp: 0.1, duration: 1.5 }}>
        <SiteContentProvider>
          <ScrollToTop />
          <PageTransition />
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/services" element={<Services />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/portfolio/:categoryId/:slug" element={<ProjectDetail />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
            </Routes>
          </Layout>
        </SiteContentProvider>
      </ReactLenis>
    </MotionConfig>
  );
}

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          <Route
            path="/admin/*"
            element={
              <Suspense fallback={<div className="min-h-screen bg-background" />}>
                <AdminApp />
              </Suspense>
            }
          />
          <Route path="/*" element={<PublicSite />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
