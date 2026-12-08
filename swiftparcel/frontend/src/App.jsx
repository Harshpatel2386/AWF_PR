import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

export default function App() {
  return <><NavBar/><Routes><Route path="/" element={<LoginPage/>}/><Route path="/book" element={<ProtectedRoute><BookParcelPage/></ProtectedRoute>}/><Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage/></ProtectedRoute>}/><Route path="/agent" element={<ProtectedRoute role="agent"><Suspense fallback={<main className="page-wrap state-panel">Loading agent tools…</main>}><AgentPanel/></Suspense></ProtectedRoute>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes><footer className="footer">© 2026 SwiftParcel <span>Delivering peace of mind.</span></footer></>;
}
