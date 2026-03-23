import React from 'react';
import { Route, Routes } from "react-router";
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import toast from "react-hot-toast";

const App = () => {
  return (
  
  
  
    <div data-theme="coffee">

      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/home" element={<Dashboard />} />
      
      </Routes>





  </div>
  );
}

export default App
