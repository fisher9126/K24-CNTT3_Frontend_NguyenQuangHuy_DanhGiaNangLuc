import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api from '../api/axiosClient.js'
import PageHeader from '../components/PageHeader.jsx'
import ProductTable from '../components/ProductTable.jsx'
import ConfirmDialog from '../components/ConfirmDialog'



export default function ProductListPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reload, setReload] = useState(0) 

  const [deleting, setDeleting] = useState(null) 
  const [busy, setBusy] = useState(false)

 


  useEffect(() => {
    setLoading(true)
    setError(null)
    api.get('/products', { params: { page: 1, limit: 10 } })
      .then((res) => setProducts(res.data.data))
      .catch((err) => setError(err.response?.data?.message || err.message))
      .finally(() => setLoading(false))
  }, [reload])

 
  function handleDelete() {
    setBusy(true)
    api.delete(`/products/${deleting.id}`)
      .then(() => {
        setProducts(products.filter((p) => p.id !== deleting.id))
        setDeleting(null)
        setReload(reload + 1) 
      })
      .catch((err) => {
        setError(err.response?.data?.message || err.message)
        setDeleting(null)
      })
      .finally(() => setBusy(false))
  }

  let content
  if (loading) {
    content = <p className="loading" data-testid="loading">Đang tải...</p>
  } else if (error) {
    content = (
      <div className="error-box" data-testid="error-message">
        <p>Có lỗi xảy ra: {error}</p>
        <button type="button" className="btn" data-testid="retry-button" onClick={() => setReload(reload + 1)}>
          Thử lại
        </button>
      </div>
    )
  } else if (products.length === 0) {
    content = <p className="empty" data-testid="empty-state">Không có sản phẩm nào.</p>
  } else {
    content = <ProductTable products={products} onDelete={(p) => setDeleting(p)} />
  }

  return (
    <>
      <PageHeader title="Sản phẩm">
        <button type="button" className="btn btn-primary" data-testid="add-button"
          onClick={() => navigate('/products/new')}>
          Thêm sản phẩm
        </button>
      </PageHeader>

      {content}

      {deleting && (
        <ConfirmDialog
          message={`Xoá sản phẩm "${deleting.name}"?`}
          busy={busy}
          onYes={handleDelete}
          onNo={() => setDeleting(null)}
        />
      )}

      
    </>
  )
}
