import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  sendOtp,
  verifyOtp,
  listGuestOrders,
  getGuestOrder,
  setGuestToken,
  getGuestToken,
} from '../services/bookingService';
import { formatCurrencyVND } from '../utils/formatCurrency';
import trackBanner from '../../assets/img-banner/image4.png';
import './Home.css';
import './GuestTrackPage.css';

function GuestTrackPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [channel, setChannel] = useState('sms');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orders, setOrders] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [detailCache, setDetailCache] = useState({});

  useEffect(() => {
    const bootstrap = async () => {
      if (!getGuestToken()) return;
      setLoading(true);
      try {
        const res = await listGuestOrders();
        setOrders(res?.data?.orders || []);
        setStep(3);
      } catch {
        setGuestToken(null);
      } finally {
        setLoading(false);
      }
    };
    bootstrap();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await listGuestOrders();
      setOrders(res?.data?.orders || []);
      setStep(3);
    } catch (err) {
      setError(err?.message || 'Không tải được danh sách đơn.');
      setGuestToken(null);
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    setError('');
    setLoading(true);
    try {
      await sendOtp({
        phone: phone.trim(),
        channel,
        email: channel === 'email' ? email.trim() : undefined,
      });
      setStep(2);
    } catch (err) {
      setError(err?.message || 'Không gửi được OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await verifyOtp({ phone: phone.trim(), otp: otp.trim() });
      const token = res?.data?.token;
      if (!token) throw new Error('Phản hồi không hợp lệ');
      setGuestToken(token);
      await loadOrders();
    } catch (err) {
      setError(err?.message || 'OTP không đúng.');
    } finally {
      setLoading(false);
    }
  };

  const toggleDetail = async (orderId) => {
    if (expandedId === orderId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(orderId);
    if (detailCache[orderId]) return;
    try {
      const res = await getGuestOrder(orderId);
      setDetailCache((prev) => ({ ...prev, [orderId]: res.data }));
    } catch {
      setDetailCache((prev) => ({ ...prev, [orderId]: null }));
    }
  };

  const logout = () => {
    setGuestToken(null);
    setOrders([]);
    setExpandedId(null);
    setDetailCache({});
    setStep(1);
    setOtp('');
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
            <button type="button" className="header-icon-btn" title="Đặt lịch hẹn" onClick={() => navigate('/dat-lich')}>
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
            <img src={trackBanner} alt="Theo dõi tiến độ điều trị" />
          </div>
        </div>
        <div className="hero-inner">
          <div className="hero-left">
            <h1>Theo dõi tiến độ<br />điều trị <em>tại nhà</em></h1>
            <button type="button" className="btn-primary" onClick={() => navigate('/dat-lich')}>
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

          <button type="button" className="qa-card qa-card-button" onClick={() => navigate('/dat-lich')}>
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

  return (
    <div className="home-page">
      {sharedTopSection}
      <main>
        <div style={{ maxWidth: 640, margin: '0 auto', padding: '20px 0 8px', color: '#64748b', fontSize: 13 }}>
          <Link to="/" style={{ color: '#0a7c6e', textDecoration: 'none', fontWeight: 600 }}>
            Trang chủ
          </Link>{' '}
          / <span>Theo dõi tiến độ</span>
        </div>
        <div className="track-page" id="booking">
        <div className="track-inner">
          <p style={{ color: '#64748b', fontSize: 14, marginBottom: 20 }}>
            Nhập số điện thoại đã đặt lịch, nhận OTP qua SMS hoặc email, sau đó xem các đơn và lịch buổi điều trị.
          </p>

        {step === 1 && (
          <div className="track-card">
            <h2>Bước 1 — Xác thực SĐT</h2>
            <div className="track-field">
              <label>Số điện thoại</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0901234567" />
            </div>
            <div className="track-field">
              <label>Kênh OTP</label>
              <select value={channel} onChange={(e) => setChannel(e.target.value)}>
                <option value="sms">SMS</option>
                <option value="email">Email (Gmail)</option>
              </select>
            </div>
            {channel === 'email' && (
              <div className="track-field">
                <label>Email nhận mã</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@gmail.com" />
              </div>
            )}
            {error && <p className="track-error">{error}</p>}
            <button type="button" className="track-btn" onClick={handleSendOtp} disabled={loading}>
              {loading ? 'Đang gửi...' : 'Gửi mã OTP'}
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="track-card">
            <h2>Bước 2 — Nhập OTP</h2>
            <p style={{ fontSize: 14, color: '#475569' }}>Mã gồm 6 chữ số đã gửi tới {channel === 'sms' ? 'SĐT' : 'email'} của bạn.</p>
            <div className="track-field">
              <label>Mã OTP</label>
              <input type="text" inputMode="numeric" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} />
            </div>
            {error && <p className="track-error">{error}</p>}
            <button type="button" className="track-btn" onClick={handleVerify} disabled={loading || otp.length !== 6}>
              {loading ? 'Đang xác thực...' : 'Xác thực'}
            </button>
            <button type="button" className="track-btn track-btn-ghost" onClick={() => setStep(1)} disabled={loading}>
              Đổi SĐT
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="track-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <h2 style={{ margin: 0 }}>Đơn của bạn</h2>
              <button type="button" className="track-logout" onClick={logout}>
                Đăng xuất phiên
              </button>
            </div>
            {loading && <p>Đang tải...</p>}
            {error && <p className="track-error">{error}</p>}
            {!loading && orders.length === 0 && <p>Bạn chưa có đơn nào với số này.</p>}
            {orders.map((o) => (
              <div key={o.order_id}>
                <button type="button" className="track-order" onClick={() => toggleDetail(o.order_id)}>
                  <strong>#{o.order_id}</strong> — {o.service_name}
                  <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
                    {o.status} · Thanh toán: {o.payment_status} ·{' '}
                    {formatCurrencyVND(Number(o.total_amount))}
                  </div>
                </button>
                {expandedId === o.order_id && detailCache[o.order_id] && (
                  <div className="track-detail">
                    <p>
                      <strong>Khách:</strong> {detailCache[o.order_id].order?.guest_name} — {detailCache[o.order_id].order?.guest_phone}
                    </p>
                    <p>
                      <strong>Địa chỉ:</strong> {detailCache[o.order_id].order?.address}, {detailCache[o.order_id].order?.province}
                    </p>
                    <h4 style={{ margin: '12px 0 6px' }}>Buổi điều trị</h4>
                    {(detailCache[o.order_id].sessions || []).map((s) => (
                      <div key={s.session_id} className="track-session">
                        Buổi {s.session_number}: {s.scheduled_date ? String(s.scheduled_date).slice(0, 10) : '—'}{' '}
                        {s.scheduled_time !== undefined ? String(s.scheduled_time).slice(0, 5) : ''} — {s.status}
                        {s.staff_note && (
                          <div style={{ color: '#475569', marginTop: 4 }}>
                            <em>Ghi chú NV:</em> {s.staff_note}
                          </div>
                        )}
                      </div>
                    ))}
                    {detailCache[o.order_id].report && (
                      <div style={{ marginTop: 12 }}>
                        <strong>Báo cáo tổng kết:</strong>
                        <p>{detailCache[o.order_id].report.summary}</p>
                      </div>
                    )}
                  </div>
                )}
                {expandedId === o.order_id && detailCache[o.order_id] === null && (
                  <p className="track-error">Không tải được chi tiết.</p>
                )}
              </div>
            ))}
          </div>
        )}
        </div>
      </div>
      </main>
      {sharedFooter}
    </div>
  );
}

export default GuestTrackPage;
