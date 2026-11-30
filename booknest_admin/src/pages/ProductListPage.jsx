import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import api from '../api/axiosClient.js'
import PageHeader from '../components/PageHeader.jsx'
import ProductTable from '../components/ProductTable.jsx'
import ConfirmDialog from '../components/ConfirmDialog'
import useProductSearch from '../hooks/useProductSearch.js'
import { categoryNames } from '../data/sample.js'

const LIMIT = 10
const STATUSES = ['active', 'inactive']
const FALLBACK_CATEGORIES = Object.entries(categoryNames).map(([id, name]) => ({ id, name }))

// Đọc tham số từ URL và chuẩn hoá các giá trị sai (page=-3, page=abc, status lạ...)
function readParams(searchParams) {
  const q = searchParams.get('q') || ''
  const category = searchParams.get('category') || ''
  const statusRaw = searchParams.get('status') || ''
  const status = STATUSES.includes(statusRaw) ? statusRaw : ''
  const pageNum = Number(searchParams.get('page'))
  const page = Number.isInteger(pageNum) && pageNum >= 1 ? pageNum : 1
  return { q, category, status, page }
}

export default function ProductListPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { q, category, status, page } = readParams(searchParams)

  const [keyword, setKeyword] = useState(q)
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES)
  const [reload, setReload] = useState(0)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  const { data: products, total, loading, error } = useProductSearch({ q, category, status, page, limit: LIMIT, reload })
  const totalPages = Math.max(1, Math.ceil(total / LIMIT))

  // Cập nhật URL: chỉ giữ tham số có giá trị, đổi bộ lọc thì về trang 1
  function updateParams(changes, { resetPage = true, replace = false } = {}) {
    const next = { q, category, status, page, ...changes }
    if (resetPage && !('page' in changes)) next.page = 1
    const sp = new URLSearchParams()
    if (next.q.trim()) sp.set('q', next.q.trim())
    if (next.category) sp.set('category', next.category)
    if (next.status) sp.set('status', next.status)
    if (next.page > 1) sp.set('page', String(next.page))
    setSearchParams(sp, { replace })
  }

  // Tải danh mục cho ô lọc (lỗi thì dùng danh sách có sẵn)
  useEffect(() => {
    api.get('/categories').then((res) => {
      if (Array.isArray(res.data) && res.data.length) setCategories(res.data)
    }).catch(() => {})
  }, [])

  // URL đổi từ bên ngoài (Back/Forward, dán link) -> đồng bộ lại ô tìm kiếm
  useEffect(() => {
    setKeyword(q)
  }, [q])

  // Debounce 400ms: gõ xong mới cập nhật URL và gọi API
  useEffect(() => {
    if (keyword.trim() === q.trim()) return
    const t = setTimeout(() => updateParams({ q: keyword }, { replace: true }), 400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyword])

  // Chuẩn hoá URL khi có giá trị không hợp lệ hoặc page vượt quá số trang (page=999)
  useEffect(() => {
    const raw = searchParams.get('page')
    const badPage = raw !== null && String(page) !== raw
    const badStatus = (searchParams.get('status') || '') !== status
    const overPage = !loading && !error && total > 0 && page > totalPages
    if (badPage || badStatus || overPage) {
      updateParams({ page: overPage ? totalPages : page }, { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, loading, error, total, totalPages])

  function handleDelete() {
    setBusy(true)
    setDeleteError(null)
    api.delete(`/products/${deleting.id}`)
      .then(() => {
        setDeleting(null)
        // Xoá phần tử cuối cùng của trang cuối -> lùi về trang trước
        if (products.length === 1 && page > 1) updateParams({ page: page - 1 })
        else setReload((r) => r + 1)
      })
      .catch((err) => {
        setDeleteError(err.response?.data?.message || err.message)
        setDeleting(null)
      })
      .finally(() => setBusy(false))
  }

  function clearFilters() {
    setKeyword('')
    setSearchParams(new URLSearchParams())
  }

  const hasFilter = Boolean(q.trim() || category || status)

  let content
  if (loading) {
    content = <p className="loading" data-testid="loading">Đang tải...</p>
  } else if (error) {
    content = (
      <div className="error-box" data-testid="error-message">
        <p>Có lỗi xảy ra: {error}</p>
        <button type="button" className="btn" data-testid="retry-button" onClick={() => setReload((r) => r + 1)}>
          Thử lại
        </button>
      </div>
    )
  } else if (products.length === 0) {
    content = (
      <p className="empty" data-testid="empty-state">
        {hasFilter ? 'Không tìm thấy sản phẩm phù hợp.' : 'Không có sản phẩm nào.'}
      </p>
    )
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

      <div className="filters">
        <input
          type="search"
          className="input"
          placeholder="Tìm theo tên hoặc SKU..."
          data-testid="search-input"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <select className="input" data-testid="category-filter" value={category}
          onChange={(e) => updateParams({ category: e.target.value })}>
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="input" data-testid="status-filter" value={status}
          onChange={(e) => updateParams({ status: e.target.value })}>
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang phát hành</option>
          <option value="inactive">Ngừng phát hành</option>
        </select>
        {hasFilter && (
          <button type="button" className="btn" data-testid="clear-filters" onClick={clearFilters}>Xoá lọc</button>
        )}
      </div>

      {deleteError && <p className="error-box" data-testid="delete-error">Xoá thất bại: {deleteError}</p>}

      {content}

      {!error && total > 0 && (
        <div className="pagination" data-testid="pagination">
          <button type="button" className="btn" data-testid="prev-page"
            disabled={loading || page <= 1}
            onClick={() => updateParams({ page: page - 1 })}>
            ‹ Trước
          </button>
          <span data-testid="page-info">Trang {Math.min(page, totalPages)} / {totalPages} · {total} sản phẩm</span>
          <button type="button" className="btn" data-testid="next-page"
            disabled={loading || page >= totalPages}
            onClick={() => updateParams({ page: page + 1 })}>
            Sau ›
          </button>
        </div>
      )}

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
