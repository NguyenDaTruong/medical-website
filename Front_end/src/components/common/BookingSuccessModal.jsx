import React from 'react';
import { formatCurrencyVND } from '../../pages/utils/formatCurrency';
import './BookingFormModal.css';

function BookingSuccessModal({ result, onClose }) {
  const data = result?.data || {};
  return (
    <div className="bm-overlay" role="dialog" aria-modal="true">
      <div className="bm-modal">
        <button type="button" className="bm-close" onClick={onClose} aria-label="Đóng">
          ×
        </button>
        <div className="bm-header">
          <h2>Đặt lịch thành công</h2>
          <p className="bm-service-name">{result?.message}</p>
        </div>

        <div className="bm-summary" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <span className="bm-summary-label">Mã đơn:</span>
            <strong>#{data.order_id}</strong>
          </div>
          <div>
            <span className="bm-summary-label">Dịch vụ:</span>
            <strong>{data.service_name}</strong>
          </div>
          <div>
            <span className="bm-summary-label">Số buổi:</span>
            <strong>{data.total_sessions}</strong>
          </div>
          <div>
            <span className="bm-summary-label">Giá / buổi:</span>
            <strong>{formatCurrencyVND(data.price_per_session)}</strong>
          </div>
          <div className="bm-summary-total" style={{ gridColumn: '1 / -1' }}>
            <span className="bm-summary-label">Tạm tính:</span>
            <strong>{formatCurrencyVND(data.total_amount)}</strong>
          </div>
        </div>

        <p style={{ margin: '14px 0 0', color: '#475569', fontSize: 14 }}>
          Đơn của bạn đang ở trạng thái <strong>chờ phân công nhân viên</strong>. Chúng tôi sẽ
          liên hệ qua số điện thoại để xác nhận lịch chi tiết. Bạn có thể đóng cửa sổ này.
        </p>

        <div className="bm-actions">
          <button type="button" className="bm-btn bm-btn-primary" onClick={onClose}>
            Đã hiểu
          </button>
        </div>
      </div>
    </div>
  );
}

export default BookingSuccessModal;
