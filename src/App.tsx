import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Visualizer from './pages/Visualizer';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        {/* dynamic route for respective algorithms */}
        <Route path="/algo/:id" element={<Visualizer />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;