import React from 'react'
import { Routes, Route, Outlet, Navigate } from 'react-router-dom'
import ProductListPage from './pages/ProductListPage'


function Layout() {
  return (
    <>
      <header className="app-header " >BookNest Admin</header>
      <main className="app-main"><Outlet /></main>
    </>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/products" replace />} />
        <Route path="products" element={<ProductListPage />} />
        
      </Route>
    </Routes>
  )
}
