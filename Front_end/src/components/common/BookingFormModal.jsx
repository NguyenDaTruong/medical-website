import React, { useEffect, useMemo, useState } from 'react';
import { createBooking } from '../../pages/services/bookingService';
import { formatCurrencyVND } from '../../pages/utils/formatCurrency';
import './BookingFormModal.css';

const initialForm = {
  full_name: '',
  phone: '',
  email: '',
  province: '',
  address: '',
  health_note: '',
};

function BookingFormModal({ service, onClose, onSuccess }) {
  const [form, setForm] = useState(initialForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const provinces = useMemo(() => service?.prices || [], [service]);

  useEffect(() => {
    if (provinces.length && !form.province) {
      setForm((prev) => ({ ...prev, province: provinces[0].province }));
    }
  }, [provinces, form.province]);

  const selectedPrice = useMemo(() => {
    const found = provinces.find((p) => p.province === form.province);
    return found ? found.price_per_session : null;
  }, [provinces, form.province]);

  const totalSessions = service?.default_sessions || 10;
  const estimatedTotal = selectedPrice ? selectedPrice * totalSessions : null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        address: form.address.trim(),
        health_note: form.health_note.trim() || undefined,
        service_id: service.service_id,
      };
      const result = await createBooking(payload);
      onSuccess?.(result);
    } catch (err) {
      if (err && Array.isArray(err.details)) {
        const map = {};
        err.details.forEach((d) => {
          if (d.field) map[d.field] = d.message;
        });
        setFieldErrors(map);
        setServerError(err.message || 'Vui lòng kiểm tra lại thông tin.');
      } else {
        setServerError(err?.message || 'Không thể đặt lịch lúc này. Vui lòng thử lại.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bm-overlay" role="dialog" aria-modal="true">
      <div className="bm-modal">
        <button type="button" className="bm-close" onClick={onClose} aria-label="Đóng">
          ×
        </button>

        <div className="bm-header">
          <h2>Đặt lịch dịch vụ</h2>
          <p className="bm-service-name">{service?.name}</p>
        </div>

        <form className="bm-form" onSubmit={handleSubmit} noValidate>
          <div className="bm-row">
            <label className="bm-field">
              <span>Họ và tên <em>*</em></span>
              <input
                type="text"
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder="Nguyễn Văn A"
                disabled={submitting}
              />
              {fieldErrors.full_name && <small className="bm-error">{fieldErrors.full_name}</small>}
            </label>

            <label className="bm-field">
              <span>Số điện thoại <em>*</em></span>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="0901234567"
                disabled={submitting}
              />
              {fieldErrors.phone && <small className="bm-error">{fieldErrors.phone}</small>}
            </label>
          </div>

          <label className="bm-field">
            <span>Email (không bắt buộc)</span>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="ban@example.com"
              disabled={submitting}
            />
            {fieldErrors.email && <small className="bm-error">{fieldErrors.email}</small>}
          </label>

          <div className="bm-row">
            <label className="bm-field">
              <span>Tỉnh / Thành <em>*</em></span>
              <select
                name="province"
                value={form.province}
                onChange={handleChange}
                disabled={submitting || provinces.length === 0}
              >
                {provinces.length === 0 && <option value="">Chưa có giá</option>}
                {provinces.map((p) => (
                  <option key={p.province} value={p.province}>
                    {p.province} — {formatCurrencyVND(p.price_per_session)}/buổi
                  </option>
                ))}
              </select>
              {fieldErrors.province && <small className="bm-error">{fieldErrors.province}</small>}
            </label>

            <label className="bm-field">
              <span>Địa chỉ điều trị <em>*</em></span>
              <input
                type="text"
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Số nhà, đường, quận/huyện"
                disabled={submitting}
              />
              {fieldErrors.address && <small className="bm-error">{fieldErrors.address}</small>}
            </label>
          </div>

          <label className="bm-field">
            <span>Nội dung / Ghi chú sức khỏe</span>
            <textarea
              name="health_note"
              value={form.health_note}
              onChange={handleChange}
              rows={4}
              placeholder="Mô tả tình trạng, mong muốn về lịch, thời gian phù hợp..."
              disabled={submitting}
            />
          </label>

          <div className="bm-summary">
            <div>
              <span className="bm-summary-label">Số buổi:</span>
              <strong>{totalSessions}</strong>
            </div>
            <div>
              <span className="bm-summary-label">Giá / buổi:</span>
              <strong>{selectedPrice ? formatCurrencyVND(selectedPrice) : '—'}</strong>
            </div>
            <div className="bm-summary-total">
              <span className="bm-summary-label">Tạm tính:</span>
              <strong>{estimatedTotal ? formatCurrencyVND(estimatedTotal) : '—'}</strong>
            </div>
          </div>

          {serverError && <div className="bm-error-banner">{serverError}</div>}

          <div className="bm-actions">
            <button type="button" className="bm-btn bm-btn-ghost" onClick={onClose} disabled={submitting}>
              Hủy
            </button>
            <button type="submit" className="bm-btn bm-btn-primary" disabled={submitting}>
              {submitting ? 'Đang gửi...' : 'Xác nhận đặt lịch'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BookingFormModal;
