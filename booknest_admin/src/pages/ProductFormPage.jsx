import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api/axiosClient.js'
import PageHeader from '../components/PageHeader.jsx'
import { categoryNames } from '../data/sample.js'

const FALLBACK_CATEGORIES = Object.entries(categoryNames).map(([id, name]) => ({ id, name }))
const EMPTY = { name: '', sku: '', category: '', price: '', stock: '', status: 'active' }
const SKU_RE = /^[A-Z]{2}-\d{5}$/

// Kiểm tra phía client, cùng quy tắc với API
function validate(v) {
  const e = {}
  const name = v.name.trim()
  if (name.length < 3 || name.length > 100) e.name = 'Tên sản phẩm từ 3 đến 100 ký tự'
  if (!SKU_RE.test(v.sku.trim())) e.sku = 'SKU có dạng AB-12345'
  if (!v.category) e.category = 'Vui lòng chọn danh mục'
  const price = Number(v.price)
  if (String(v.price).trim() === '' || !(price > 0)) e.price = 'Giá phải lớn hơn 0'
  const stock = Number(v.stock)
  if (String(v.stock).trim() === '' || !Number.isInteger(stock) || stock < 0) e.stock = 'Tồn kho là số nguyên không âm'
  if (!['active', 'inactive'].includes(v.status)) e.status = 'Trạng thái không hợp lệ'
  return e
}

export default function ProductFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES)
  const [loading, setLoading] = useState(isEdit)
  const [loadError, setLoadError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api.get('/categories').then((res) => {
      if (Array.isArray(res.data) && res.data.length) setCategories(res.data)
    }).catch(() => {})
  }, [])

  // Chế độ sửa: tải sản phẩm theo id
  useEffect(() => {
    if (!isEdit) return
    const controller = new AbortController()
    setLoading(true)
    setLoadError(null)
    api.get(`/products/${id}`, { signal: controller.signal })
      .then((res) => {
        const p = res.data
        setValues({
          name: p.name, sku: p.sku, category: p.category,
          price: String(p.price), stock: String(p.stock), status: p.status,
        })
      })
      .catch((err) => {
        if (err.code === 'ERR_CANCELED') return
        setLoadError(err.response?.status === 404 ? 'Không tìm thấy sản phẩm' : (err.response?.data?.message || err.message))
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [id, isEdit])

  function handleChange(e) {
    const { name, value } = e.target
    setValues((v) => ({ ...v, [name]: name === 'sku' ? value.toUpperCase() : value }))
    setErrors((er) => ({ ...er, [name]: undefined }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    const errs = validate(values)
    setErrors(errs)
    setFormError(null)
    if (Object.keys(errs).length) return

    const body = {
      name: values.name.trim(),
      sku: values.sku.trim(),
      category: values.category,
      price: Number(values.price),
      stock: Number(values.stock),
      status: values.status,
    }
    setSubmitting(true)
    const req = isEdit ? api.put(`/products/${id}`, body) : api.post('/products', body)
    req
      .then(() => navigate('/products'))
      .catch((err) => {
        const data = err.response?.data
        if (data?.field) setErrors({ [data.field]: data.message })
        else setFormError(data?.message || err.message)
        setSubmitting(false)
      })
  }

  const title = isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'

  if (loading) {
    return (<><PageHeader title={title} /><p className="loading" data-testid="loading">Đang tải...</p></>)
  }
  if (loadError) {
    return (
      <>
        <PageHeader title={title} />
        <div className="error-box" data-testid="error-message">
          <p>{loadError}</p>
          <button type="button" className="btn" onClick={() => navigate('/products')}>Về danh sách</button>
        </div>
      </>
    )
  }

  const field = (name, label, input) => (
    <div className={`form-field${errors[name] ? ' has-error' : ''}`}>
      <label htmlFor={`f-${name}`}>{label}</label>
      {input}
      {errors[name] && <p className="field-error" data-testid={`error-${name}`}>{errors[name]}</p>}
    </div>
  )

  return (
    <>
      <PageHeader title={title} />
      <form className="product-form" data-testid="product-form" onSubmit={handleSubmit} noValidate>
        {formError && <div className="error-box" data-testid="form-error">{formError}</div>}

        {field('name', 'Tên sản phẩm', (
          <input id="f-name" name="name" className="input" data-testid="input-name"
            value={values.name} onChange={handleChange} maxLength={100} />
        ))}
        {field('sku', 'SKU', (
          <input id="f-sku" name="sku" className="input" data-testid="input-sku" placeholder="AB-12345"
            value={values.sku} onChange={handleChange} />
        ))}
        {field('category', 'Danh mục', (
          <select id="f-category" name="category" className="input" data-testid="input-category"
            value={values.category} onChange={handleChange}>
            <option value="">-- Chọn danh mục --</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        ))}
        <div className="form-row">
          {field('price', 'Giá (₫)', (
            <input id="f-price" name="price" type="number" min="1" className="input" data-testid="input-price"
              value={values.price} onChange={handleChange} />
          ))}
          {field('stock', 'Tồn kho', (
            <input id="f-stock" name="stock" type="number" min="0" step="1" className="input" data-testid="input-stock"
              value={values.stock} onChange={handleChange} />
          ))}
        </div>
        {field('status', 'Trạng thái', (
          <select id="f-status" name="status" className="input" data-testid="input-status"
            value={values.status} onChange={handleChange}>
            <option value="active">Đang phát hành</option>
            <option value="inactive">Ngừng phát hành</option>
          </select>
        ))}

        <div className="form-actions">
          <button type="button" className="btn" data-testid="cancel-button"
            onClick={() => navigate('/products')} disabled={submitting}>Huỷ</button>
          <button type="submit" className="btn btn-primary" data-testid="submit-button" disabled={submitting}>
            {submitting ? 'Đang lưu...' : (isEdit ? 'Lưu thay đổi' : 'Thêm sản phẩm')}
          </button>
        </div>
      </form>
    </>
  )
}
