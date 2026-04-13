import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './Home';
import AttestationSuite from './AttestationSuite';

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/attestation" element={<AttestationSuite />} />
      </Routes>
    </Router>
  );
};

export default App;
