import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { fetchServices } from '../services/serviceCatalog';
import {
  createBooking,
  fetchGuestProfile,
} from '../services/bookingService';
import { formatCurrencyVND } from '../utils/formatCurrency';
import bannerImage2 from '../../assets/img-banner/image2.png';
import './Home.css';
import './BookingPage.css';

const initialForm = {
  full_name: '',
  gender: '',
  phone: '',
  email: '',
  date_of_birth: '',
  province: '',
  address: '',
  visit_reason: '',
  health_note: '',
  preferred_time_slot: 'morning',
  payment_option: 'pay_later',
  data_consent: false,
};

function BookingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const serviceIdParam = searchParams.get('service_id');

  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [form, setForm] = useState(initialForm);
  const [serviceId, setServiceId] = useState(serviceIdParam ? Number(serviceIdParam) : '');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successPayload, setSuccessPayload] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoadingServices(true);
        const data = await fetchServices();
        if (!cancelled) setServices(data);
      } catch {
        if (!cancelled) setServices([]);
      } finally {
        if (!cancelled) setLoadingServices(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (serviceIdParam && Number(serviceIdParam)) {
      setServiceId(Number(serviceIdParam));
    }
  }, [serviceIdParam]);

  const service = useMemo(
    () => services.find((s) => s.service_id === Number(serviceId)),
    [services, serviceId],
  );

  const provinces = service?.prices || [];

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
  const handleBookFirstService = () => {
    if (services.length > 0) {
      navigate(`/dat-lich?service_id=${services[0].service_id}`);
    } else {
      navigate('/dat-lich');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handlePhoneBlur = async () => {
    const phone = form.phone.trim();
    if (!phone || phone.length < 9) return;
    try {
      const res = await fetchGuestProfile(phone);
      const data = res?.data;
      if (data?.found && data.profile) {
        const p = data.profile;
        setForm((prev) => ({
          ...prev,
          full_name: p.full_name || prev.full_name,
          gender: p.gender || prev.gender,
          date_of_birth: p.date_of_birth || prev.date_of_birth,
          email: p.email || prev.email,
          province: p.province || prev.province,
          address: p.address || prev.address,
        }));
      }
    } catch {
      /* ignore */
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      const payload = {
        full_name: form.full_name.trim(),
        gender: form.gender,
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        date_of_birth: form.date_of_birth,
        province: form.province,
        address: form.address.trim(),
        visit_reason: form.visit_reason.trim(),
        health_note: form.health_note.trim() || undefined,
        preferred_time_slot: form.preferred_time_slot,
        payment_option: form.payment_option,
        data_consent: form.data_consent,
        service_id: Number(serviceId),
      };
      const result = await createBooking(payload);
      setSuccessPayload(result);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err && Array.isArray(err.details)) {
        const map = {};
        err.details.forEach((d) => {
          if (d.field) map[d.field] = d.message;
        });
        setFieldErrors(map);
        setServerError(err.message || 'Vui lòng kiểm tra lại thông tin.');
      } else {
        setServerError(err?.message || 'Không thể đặt lịch lúc này.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const sharedTopSection = (
    <>
      <div className="topbar">
        <div className="topbar-inner">
          <a href="#specialists">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
            Tìm bác sĩ
          </a>
          <a href="#booking">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.36 12 19.79 19.79 0 0 1 1.21 3.26 2 2 0 0 1 3.18 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.15a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 15z" /></svg>
            Chăm sóc khách hàng
          </a>
        </div>
      </div>

      <header className="header">
        <div className="header-inner">
          <Link to="/" className="logo">
            <div className="logo-icon">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
            </div>
            <div className="logo-text">
              <div className="brand">PHCN HOME</div>
              <div className="tagline">Phục hồi chức năng tại nhà</div>
            </div>
          </Link>

          <div className="search-wrap">
            <input type="text" placeholder="Tìm kiếm dịch vụ, bác sĩ..." />
            <button type="button" aria-label="Tìm kiếm">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
            </button>
          </div>

          <div className="header-right">
            <button type="button" className="header-icon-btn" title="Đặt lịch hẹn" onClick={handleBookFirstService}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
            </button>
            <button type="button" className="header-icon-btn" title="Thông báo">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>
            </button>
            <button type="button" className="lang-btn">
              <span className="flag">VN</span>
              VI
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9" /></svg>
            </button>
          </div>
        </div>
      </header>

      <nav className="nav">
        <div className="nav-inner">
          <a href="#specialists" className="active">Chuyên khoa</a>
          <Link to="/theo-doi">Theo dõi tiến độ</Link>
          <a href="#booking">Dịch vụ tại nhà</a>
          <a href="#specialists">Đội ngũ chuyên gia</a>
          <a href="#blog">Chuyên trang sức khoẻ</a>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-bg-layer hero-bg-static" aria-hidden="true">
          <div className="hero-slide hero-slide-current">
            <img src={bannerImage2} alt="Đặt lịch khám tại nhà" />
          </div>
        </div>
        <div className="hero-inner">
          <div className="hero-left">
            <h1>Đặt lịch khám<br />tại <em>nhà riêng</em> của bạn</h1>
            <button type="button" className="btn-primary" onClick={handleBookFirstService}>
              Đặt lịch ngay
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
            </button>
          </div>

          <div className="hero-center" aria-hidden="true" />
        </div>
      </section>

      <div className="quick-actions">
        <div className="qa-cards">
          <a href="tel:1800xxxx" className="qa-card">
            <div className="qa-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.36 12 19.79 19.79 0 0 1 1.21 3.26 2 2 0 0 1 3.18 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.15a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 15z" /></svg>
            </div>
            <div className="qa-text">
              <div className="qa-title">Gọi tổng đài</div>
              <div className="qa-desc">Tư vấn và giải đáp các vấn đề của bạn</div>
            </div>
          </a>

          <button type="button" className="qa-card qa-card-button" onClick={handleBookFirstService}>
            <div className="qa-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
            </div>
            <div className="qa-text">
              <div className="qa-title">Đặt lịch hẹn</div>
              <div className="qa-desc">Đặt lịch tại nhà nhanh chóng, tiện lợi</div>
            </div>
          </button>

          <a href="#specialists" className="qa-card">
            <div className="qa-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /><path d="M12 11v4" /><path d="M10 13h4" /></svg>
            </div>
            <div className="qa-text">
              <div className="qa-title">Tìm chuyên gia</div>
              <div className="qa-desc">Tìm kiếm chuyên gia phù hợp với tình trạng của bạn</div>
            </div>
          </a>
        </div>
      </div>
    </>
  );

  const sharedFooter = (
    <footer className="home-footer" id="blog">
      <div className="home-footer-inner">
        <div>
          <h4>PHCN HOME</h4>
          <p>Phục hồi chức năng tại nhà an toàn, chuyên nghiệp và linh hoạt lịch hẹn.</p>
        </div>
        <div>
          <h5>Thông tin liên hệ</h5>
          <p>Hotline: 1800 xxxx</p>
          <p>Email: cskh@phcnhome.vn</p>
        </div>
        <div>
          <h5>Liên kết nhanh</h5>
          <p>Đặt lịch tại nhà</p>
          <p>Đội ngũ chuyên gia</p>
        </div>
      </div>
    </footer>
  );

  if (successPayload?.success && successPayload?.data) {
    const d = successPayload.data;
    return (
      <div className="home-page">
        {sharedTopSection}
        <main>
          <div className="booking-page" id="booking">
          <div className="booking-inner">
            <div className="bp-success">
              <h3>Đặt lịch thành công</h3>
              <p>
                Mã đơn: <strong>#{d.order_id}</strong> — {d.service_name}
              </p>
              <p>
                {d.total_sessions} buổi × {formatCurrencyVND(d.price_per_session)} ={' '}
                <strong>{formatCurrencyVND(d.total_amount)}</strong>
              </p>
              <p>Hình thức thanh toán: {d.payment_option === 'pay_now' ? 'Thanh toán ngay' : 'Thanh toán sau khi xác nhận'}</p>
              <p>
                Theo dõi tiến độ tại{' '}
                <Link className="bp-link" to="/theo-doi">
                  trang Theo dõi (SĐT + OTP)
                </Link>
                .
              </p>
            </div>
            <div className="bp-actions" style={{ marginTop: 16 }}>
              <button type="button" className="bp-btn bp-btn-primary" onClick={() => navigate('/')}>
                Về trang chủ
              </button>
              <Link className="bp-btn bp-btn-ghost" to="/theo-doi" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
                Theo dõi đơn
              </Link>
            </div>
          </div>
          </div>
        </main>
        {sharedFooter}
      </div>
    );
  }

  return (
    <div className="home-page">
      {sharedTopSection}
      <main>
        <div style={{ maxWidth: 720, margin: '0 auto', padding: '20px 0 8px', color: '#64748b', fontSize: 13 }}>
          <Link to="/" style={{ color: '#0a7c6e', textDecoration: 'none', fontWeight: 600 }}>
            Trang chủ
          </Link>{' '}
          / <span>Đặt lịch khám</span>
        </div>
        <div className="booking-page" id="booking">
        <div className="booking-inner">
          <p className="booking-lead">
            Điền chi tiết đặt hẹn và thông tin của bạn. Không cần tài khoản — sau khi đặt bạn có thể tra cứu bằng SĐT và OTP.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <section className="booking-card">
              <h2>Chi tiết đặt hẹn</h2>

            <div className="bp-field" style={{ marginBottom: 14 }}>
              <span className="label">
                Dịch vụ <em>*</em>
              </span>
              <select
                name="service_select"
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value ? Number(e.target.value) : '')}
                disabled={submitting || loadingServices}
              >
                <option value="">— Chọn dịch vụ —</option>
                {services.map((s) => (
                  <option key={s.service_id} value={s.service_id}>
                    {s.name}
                  </option>
                ))}
              </select>
              {fieldErrors.service_id && <small className="err">{fieldErrors.service_id}</small>}
            </div>

            <div className="bp-grid">
              <div className="bp-field">
                <span className="label">
                  Tỉnh / Thành <em>*</em>
                </span>
                <select name="province" value={form.province} onChange={handleChange} disabled={submitting || !provinces.length}>
                  {!provinces.length && <option value="">Chọn dịch vụ trước</option>}
                  {provinces.map((p) => (
                    <option key={p.province} value={p.province}>
                      {p.province} — {formatCurrencyVND(p.price_per_session)}/buổi
                    </option>
                  ))}
                </select>
                {fieldErrors.province && <small className="err">{fieldErrors.province}</small>}
              </div>

              <div className="bp-field">
                <span className="label">
                  Khung giờ mong muốn <em>*</em>
                </span>
                <select name="preferred_time_slot" value={form.preferred_time_slot} onChange={handleChange} disabled={submitting}>
                  <option value="morning">Buổi sáng</option>
                  <option value="afternoon">Buổi chiều</option>
                  <option value="evening">Buổi tối</option>
                </select>
                {fieldErrors.preferred_time_slot && <small className="err">{fieldErrors.preferred_time_slot}</small>}
              </div>
            </div>

            <div className="bp-field" style={{ marginTop: 14 }}>
              <span className="label">
                Địa chỉ điều trị <em>*</em>
              </span>
              <input name="address" value={form.address} onChange={handleChange} placeholder="Số nhà, đường, quận/huyện" disabled={submitting} />
              {fieldErrors.address && <small className="err">{fieldErrors.address}</small>}
            </div>

            <div className="bp-field" style={{ marginTop: 14 }}>
              <span className="label">
                Thanh toán <em>*</em>
              </span>
              <select name="payment_option" value={form.payment_option} onChange={handleChange} disabled={submitting}>
                <option value="pay_later">Chờ xác nhận — thanh toán sau</option>
                <option value="pay_now">Thanh toán ngay (VNPay/MoMo — sắp có)</option>
              </select>
              {fieldErrors.payment_option && <small className="err">{fieldErrors.payment_option}</small>}
            </div>

            <div className="bp-summary">
              <div>
                <span className="label">Số buổi</span>
                <strong>{service ? totalSessions : '—'}</strong>
              </div>
              <div>
                <span className="label">Giá / buổi</span>
                <strong>{selectedPrice ? formatCurrencyVND(selectedPrice) : '—'}</strong>
              </div>
              <div>
                <span className="label">Tạm tính</span>
                <strong>{estimatedTotal ? formatCurrencyVND(estimatedTotal) : '—'}</strong>
              </div>
            </div>
          </section>

          <section className="booking-card">
            <h2>Thông tin khách hàng</h2>

            <div className="bp-grid">
              <div className="bp-field">
                <span className="label">
                  Họ và tên <em>*</em>
                </span>
                <input name="full_name" value={form.full_name} onChange={handleChange} disabled={submitting} />
                {fieldErrors.full_name && <small className="err">{fieldErrors.full_name}</small>}
              </div>

              <div className="bp-field">
                <span className="label">
                  Giới tính <em>*</em>
                </span>
                <div className="bp-radio-row">
                  <label>
                    <input type="radio" name="gender" value="male" checked={form.gender === 'male'} onChange={handleChange} />
                    Nam
                  </label>
                  <label>
                    <input type="radio" name="gender" value="female" checked={form.gender === 'female'} onChange={handleChange} />
                    Nữ
                  </label>
                  <label>
                    <input type="radio" name="gender" value="other" checked={form.gender === 'other'} onChange={handleChange} />
                    Khác
                  </label>
                </div>
                {fieldErrors.gender && <small className="err">{fieldErrors.gender}</small>}
              </div>
            </div>

            <div className="bp-grid" style={{ marginTop: 14 }}>
              <div className="bp-field">
                <span className="label">
                  Số điện thoại <em>*</em>
                </span>
                <input name="phone" type="tel" value={form.phone} onChange={handleChange} onBlur={handlePhoneBlur} placeholder="0901234567" disabled={submitting} />
                {fieldErrors.phone && <small className="err">{fieldErrors.phone}</small>}
                <p className="bp-note">
                  Lưu ý: SMS OTP chỉ gửi được cho thuê bao nội địa. Thuê bao quốc tế vui lòng nhập email để nhận mã qua Gmail khi tra cứu đơn.
                </p>
              </div>

              <div className="bp-field">
                <span className="label">
                  Ngày sinh <em>*</em>
                </span>
                <input name="date_of_birth" type="date" value={form.date_of_birth} onChange={handleChange} disabled={submitting} />
                {fieldErrors.date_of_birth && <small className="err">{fieldErrors.date_of_birth}</small>}
              </div>
            </div>

            <div className="bp-field" style={{ marginTop: 14 }}>
              <span className="label">Email</span>
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Để nhận OTP / xác nhận qua email" disabled={submitting} />
              {fieldErrors.email && <small className="err">{fieldErrors.email}</small>}
            </div>

            <div className="bp-field" style={{ marginTop: 14 }}>
              <span className="label">
                Lý do khám / triệu chứng <em>*</em>
              </span>
              <textarea name="visit_reason" rows={4} value={form.visit_reason} onChange={handleChange} disabled={submitting} />
              {fieldErrors.visit_reason && <small className="err">{fieldErrors.visit_reason}</small>}
            </div>

            <div className="bp-field" style={{ marginTop: 14 }}>
              <span className="label">Ghi chú thêm (không bắt buộc)</span>
              <textarea name="health_note" rows={3} value={form.health_note} onChange={handleChange} disabled={submitting} />
            </div>

            <label className="bp-consent" style={{ marginTop: 16 }}>
              <input name="data_consent" type="checkbox" checked={form.data_consent} onChange={handleChange} />
              <span>
                Tôi đã đọc và đồng ý với chính sách bảo vệ dữ liệu cá nhân và chấp thuận để đơn vị xử lý dữ liệu của tôi theo quy định pháp luật. <em>*</em>
              </span>
            </label>
            {fieldErrors.data_consent && <small className="err">{fieldErrors.data_consent}</small>}
          </section>

          {serverError && (
            <div className="booking-card" style={{ borderColor: '#fecaca', background: '#fef2f2', color: '#b91c1c' }}>
              {serverError}
            </div>
          )}

            <div className="bp-actions">
              <button type="submit" className="bp-btn bp-btn-primary" disabled={submitting || !serviceId}>
                {submitting ? 'Đang gửi...' : 'Xác nhận đặt lịch'}
              </button>
              <button type="button" className="bp-btn bp-btn-ghost" onClick={() => navigate(-1)} disabled={submitting}>
                Quay lại
              </button>
            </div>
          </form>
        </div>
      </div>
      </main>
      {sharedFooter}
    </div>
  );
}

export default BookingPage;
