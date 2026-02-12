import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import KitchenDashboard from './components/KitchenDashboard';

function App() {
  return (
    <Router>
      <Toaster position="top-right" richColors />
      <Routes>
        <Route path="/" element={<KitchenDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
