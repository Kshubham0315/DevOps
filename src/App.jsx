import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { HomePage } from './pages/HomePage';
import { InternshipsPage } from './pages/InternshipsPage';
import { HackathonsPage } from './pages/HackathonsPage';
import { LearningHubPage } from './pages/LearningHubPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { RoadmapsPage } from './pages/RoadmapsPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { MonitoringPage } from './pages/MonitoringPage';
import { BudgetPage } from './pages/BudgetPage';
import { NotFoundPage } from './pages/NotFoundPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <MainLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/internships" element={<InternshipsPage />} />
          <Route path="/hackathons" element={<HackathonsPage />} />
          <Route path="/learning" element={<LearningHubPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/roadmaps" element={<RoadmapsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/monitoring" element={<MonitoringPage />} />
          <Route path="/budget" element={<BudgetPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}
