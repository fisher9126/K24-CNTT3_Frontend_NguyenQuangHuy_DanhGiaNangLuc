import React from 'react'
import { Routes, Route, Outlet, Navigate } from 'react-router-dom'
import ProductListPage from './pages/ProductListPage'
import ProductFormPage from './pages/ProductFormPage'

function Layout() {
  return (
    <>
      <header className="app-header">BookNest Admin</header>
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
        <Route path="products/new" element={<ProductFormPage />} />
        <Route path="products/:id/edit" element={<ProductFormPage />} />
        <Route path="*" element={<Navigate to="/products" replace />} />
      </Route>
    </Routes>
  )
}
