import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Jobs from './pages/Jobs';
import Trends from './pages/Trends';
import SalaryAnalytics from './pages/SalaryAnalytics';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/trends" element={<Trends />} />
          <Route path="/salary-analytics" element={<SalaryAnalytics />} />
        </Routes>
      </Layout>
    </ErrorBoundary>
  );
}

export default App; 