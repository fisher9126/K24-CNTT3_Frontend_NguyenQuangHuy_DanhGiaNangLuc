// Mục 4.3.4c – Hook đã sửa từ src/ai/useProductSearch_ai.js.
// Lỗi của bản AI: khi tham số đổi nhanh, request cũ (chậm) có thể trả về SAU request mới
// và ghi đè dữ liệu -> danh sách không khớp với từ khoá/bộ lọc đang chọn (race condition).
// Cách sửa: mỗi lần tham số đổi thì huỷ request trước bằng AbortController,
// và bỏ qua mọi kết quả/lỗi của request đã bị huỷ.
import { useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

export default function useProductSearch({ q = '', category = '', status = '', page = 1, limit = 10, reload = 0 }) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setLoading(true);
    setError(null);

    const params = { page, limit };
    if (q.trim()) params.q = q.trim();
    if (category) params.category = category;
    if (status) params.status = status;

    api.get('/products', { params, signal: controller.signal })
      .then((res) => {
        if (!active) return;
        setData(res.data.data);
        setTotal(res.data.total);
      })
      .catch((err) => {
        if (!active || err.code === 'ERR_CANCELED') return;
        setError(err.response?.data?.message || err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [q, category, status, page, limit, reload]);

  return { data, total, loading, error };
}
