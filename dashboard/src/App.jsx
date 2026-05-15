import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './components/layouts/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Departments from './pages/Departments';
import Payroll from './pages/Payroll';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 1. Mặc định khi vào trang chủ (/) sẽ tự động chuyển hướng sang /login */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* 2. Public Route cho trang Login */}
        <Route path="/login" element={<Login />} />

        {/* 3. Protected Routes (Wrapped in MainLayout) */}
        {/* Xóa path="/" ở đây, biến nó thành Pathless Route dùng để bọc Layout */}
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/departments" element={<Departments />} />
          <Route path="/payroll" element={<Payroll />} />
          <Route path="/payroll/:id" element={<Payroll />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;