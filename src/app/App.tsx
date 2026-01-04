// src/App.tsx

import { Routes, Route, Outlet } from 'react-router-dom';
import { Navbar } from './nav/Navbar';
import { routes } from './pages/index.tsx';

export default function App() {
  return (
    <Navbar>
      <Routes>
        <Route path="/" element={<Outlet />}>
          {routes.map(({ path, element: Element }) => (
            <Route
              key={path}
              path={path === '/' ? undefined : path.replace(/^\//, '')}
              index={path === '/'}
              element={<Element />}
            />
          ))}
        </Route>
      </Routes>
    </Navbar>
  );
}
