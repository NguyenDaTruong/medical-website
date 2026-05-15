import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Home.css';
import './CustomerPageChrome.css';

function CustomerPageChrome({
  title,
  subtitle,
  bannerImage,
  breadcrumbLabel,
  children,
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const isTrackPage = location.pathname === '/theo-doi';
  const handleBookFirstService = () => navigate('/dat-lich');

  return (
    <div className="customer-page-shell">
      <div className="topbar">
        <div className="topbar-inner">
          <Link to="/#specialists">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            Tìm bác sĩ
          </Link>
          <Link to="/theo-doi">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.36 12 19.79 19.79 0 0 1 1.21 3.26 2 2 0 0 1 3.18 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.15a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 15z" />
            </svg>
            Chăm sóc khách hàng
          </Link>
        </div>
      </div>

      <header className="header">
        <div className="header-inner">
          <Link to="/" className="logo">
            <div className="logo-icon">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
              </svg>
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
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </button>
          </div>

          <div className="header-right">
            <button
              type="button"
              className="header-icon-btn"
              title="Đặt lịch hẹn"
              onClick={() => navigate('/dat-lich')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </button>
            <button type="button" className="header-icon-btn" title="Thông báo">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
            </button>
            <button type="button" className="lang-btn">
              <span className="flag">VN</span>
              VI
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <nav className="nav">
        <div className="nav-inner">
          <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
            Chuyên khoa
          </Link>
          <Link to="/theo-doi" className={isTrackPage ? 'active' : ''}>
            Theo dõi tiến độ
          </Link>
          <Link to="/dat-lich" className={!isTrackPage ? 'active' : ''}>
            Dịch vụ tại nhà
          </Link>
          <Link to="/">Đội ngũ chuyên gia</Link>
          <Link to="/">Chuyên trang sức khoẻ</Link>
        </div>
      </nav>

      <section
        className="page-hero"
        style={{ backgroundImage: `linear-gradient(110deg, rgba(10, 124, 110, 0.88), rgba(6, 95, 86, 0.72)), url(${bannerImage})` }}
      >
        <div className="page-hero-inner">
          <h1>{title}</h1>
          {subtitle ? <p>{subtitle}</p> : null}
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

          <Link to="/#specialists" className="qa-card">
            <div className="qa-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /><path d="M12 11v4" /><path d="M10 13h4" /></svg>
            </div>
            <div className="qa-text">
              <div className="qa-title">Tìm chuyên gia</div>
              <div className="qa-desc">Tìm kiếm chuyên gia phù hợp với tình trạng của bạn</div>
            </div>
          </Link>
        </div>
      </div>

      {/* Quy ước: phần main từ đây là content của từng trang */}
      <main className="page-content-shell">
        <div className="content-breadcrumb">
          <Link to="/">Trang chủ</Link>
          <span>/</span>
          <span>{breadcrumbLabel}</span>
        </div>
        {children}
      </main>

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
    </div>
  );
}

export default CustomerPageChrome;
