import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { fetchServices } from '../services/serviceCatalog';
import { formatCurrencyVND } from '../utils/formatCurrency';
import bannerImage1 from '../../assets/img-banner/image1.png';
import bannerImage2 from '../../assets/img-banner/image2.png';
import bannerImage3 from '../../assets/img-banner/image3.png';
import bannerImage4 from '../../assets/img-banner/image4.png';
import bannerImage5 from '../../assets/img-banner/image5.png';
import doctorImage from '../../assets/img-boking-page/doctor.png';
import doctorrImage from '../../assets/img-contents/doctorr.png';

import './Home.css';

const HERO_BANNERS = [bannerImage1, bannerImage2, bannerImage3, bannerImage4, bannerImage5].slice(0, 5);

const LANDING_LIBRARY_TABS = [
  'Tất cả',
  'Cột sống & lưng',
  'Khớp gối & hông',
  'Vai & cánh tay',
  'Sau đột quỵ',
  'Trẻ em',
  'Người cao tuổi',
];

const LANDING_EXERCISES = [
  {
    grad: 'grad-2',
    badges: [{ cls: 'new', label: 'Mới' }],
    duration: '15 phút',
    category: 'Cột sống & lưng',
    title: 'Bài tập kéo giãn cột sống thắt lưng',
    desc: 'Giảm đau lưng dưới, tăng tính linh hoạt cột sống thắt lưng và cải thiện tư thế đứng.',
    levelDots: [1, 1, 0],
    levelText: 'Trung bình',
    parts: ['Lưng dưới', 'Hông'],
  },
  {
    grad: 'grad-1',
    badges: [{ cls: 'hot', label: 'Phổ biến' }],
    duration: '20 phút',
    category: 'Khớp gối & hông',
    title: 'Phục hồi khớp gối sau phẫu thuật',
    desc: 'Chuỗi bài tập nhẹ nhàng giúp phục hồi biên độ vận động khớp gối và tăng cường cơ đùi.',
    levelDots: [1, 0, 0],
    levelText: 'Dễ',
    parts: ['Khớp gối', 'Đùi'],
  },
  {
    grad: 'grad-4',
    badges: [],
    duration: '25 phút',
    category: 'Vai & cánh tay',
    title: 'Tăng biên độ vận động khớp vai',
    desc: 'Phục hồi chức năng khớp vai sau chấn thương hoặc viêm quanh khớp, giảm đau vai gáy hiệu quả.',
    levelDots: [1, 1, 1],
    levelText: 'Nâng cao',
    parts: ['Vai', 'Cổ'],
  },
  {
    grad: 'grad-5',
    badges: [{ cls: 'new', label: 'Mới' }],
    duration: '30 phút',
    category: 'Sau đột quỵ',
    title: 'Bài tập vận động tay sau đột quỵ',
    desc: 'Phục hồi chức năng vận động tinh tế của bàn tay và cánh tay, tái lập kết nối thần kinh cơ.',
    levelDots: [1, 0, 0],
    levelText: 'Dễ',
    parts: ['Bàn tay', 'Cánh tay'],
  },
  {
    grad: 'grad-3',
    badges: [{ cls: 'hot', label: 'Phổ biến' }],
    duration: '20 phút',
    category: 'Người cao tuổi',
    title: 'Bài tập thăng bằng cho người cao tuổi',
    desc: 'Cải thiện thăng bằng và phối hợp vận động, giảm nguy cơ té ngã cho người cao tuổi tại nhà.',
    levelDots: [1, 0, 0],
    levelText: 'Dễ',
    parts: ['Toàn thân'],
  },
  {
    grad: 'grad-6',
    badges: [],
    duration: '15 phút',
    category: 'Trẻ em',
    title: 'Phát triển vận động cho trẻ chậm đi',
    desc: 'Chuỗi bài tập kích thích phát triển cơ chân và khả năng đứng vững cho trẻ chậm phát triển vận động.',
    levelDots: [1, 1, 0],
    levelText: 'Trung bình',
    parts: ['Chân', 'Thăng bằng'],
  },
];



function Home() {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [activeDot, setActiveDot] = useState(0);
  const [previousDot, setPreviousDot] = useState(0);
  const [isBannerSliding, setIsBannerSliding] = useState(false);
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [libraryTab, setLibraryTab] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        const data = await fetchServices();
        if (!cancelled) {
          setServices(data);
          setLoadError('');
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err?.message || 'Không tải được danh sách dịch vụ');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (HERO_BANNERS.length <= 1) return undefined;
    const interval = setInterval(() => {
      setActiveDot((current) => {
        const next = (current + 1) % HERO_BANNERS.length;
        setPreviousDot(current);
        setIsBannerSliding(true);
        return next;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isBannerSliding) return undefined;
    const timer = setTimeout(() => {
      setIsBannerSliding(false);
    }, 700);
    return () => clearTimeout(timer);
  }, [isBannerSliding]);

  useEffect(() => {
    const onScroll = () => {
      setShowTopBtn(window.scrollY > 200);
    };
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const root = document.querySelector('.home-landing');
    if (!root) return undefined;
    const els = root.querySelectorAll('.landing-reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('landing-reveal-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleBookClick = (service) => {
    navigate(`/dat-lich?service_id=${service.service_id}`);
  };

  const handleBookFirstService = () => {
    if (services.length > 0) {
      navigate(`/dat-lich?service_id=${services[0].service_id}`);
    } else {
      navigate('/dat-lich');
    }
  };

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeBanner = (nextIndex) => {
    setActiveDot((current) => {
      if (nextIndex === current) return current;
      setPreviousDot(current);
      setIsBannerSliding(true);
      return nextIndex;
    });
  };

  const currentBanner = HERO_BANNERS[activeDot] || HERO_BANNERS[0];
  const previousBanner = HERO_BANNERS[previousDot] || HERO_BANNERS[0];

  return (
    <div className="home-page">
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
{/* ------------------------------------------------Header + Nav------------------------------------------------ */}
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

{/* ------------------------------------------------Banner------------------------------------------------ */}
      <section className="hero">
        <div className="hero-bg-layer" aria-hidden="true">
          <div className={`hero-slide hero-slide-prev ${isBannerSliding ? 'is-sliding' : ''}`}>
            <img src={previousBanner} alt="" />
          </div>
          <div className={`hero-slide hero-slide-current ${isBannerSliding ? 'is-sliding' : ''}`}>
            <img src={currentBanner} alt="" />
          </div>
        </div>
        <div className="hero-inner">
          <div className="hero-left">
            <h1>Phục hồi chức năng<br />tại <em>nhà riêng</em> của bạn</h1>
            <button type="button" className="btn-primary" onClick={handleBookFirstService}>
              Đặt lịch ngay
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
            </button>
          </div>

          <div className="hero-center" aria-hidden="true" />

          {/* <div className="hero-right">
            <div className="hero-banner">
              <div className="brand-sm">Ưu đãi tháng nàynày</div>
              <div className="banner-title">Miễn Phí<br />Buổi Đầu</div>
              <div className="banner-sub">Trải nghiệm ngay hôm nay</div>
              <button type="button" className="btn-banner" onClick={handleBookFirstService}>Nhận ưu đãi ngay</button>
            </div>
          </div> */}
        </div>

        <div className="hero-dots">
          {HERO_BANNERS.map((_, dotIndex) => (
            <button
              key={dotIndex}
              type="button"
              className={`dot ${activeDot === dotIndex ? 'active' : ''}`}
              onClick={() => handleChangeBanner(dotIndex)}
              aria-label={`Chuyển slide ${dotIndex + 1}`}
            />
          ))}
        </div>
      </section>

{/* ------------------------------------------------Quick Actions------------------------------------------------ */}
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

      <div className="home-landing">
        <section className="why-section" aria-labelledby="why-heading">
          <div className="landing-container">
            <div className="why-inner">
              <div className="why-left landing-reveal">
                <div className="why-img-wrap">
                  <div className="why-img">
                    <img src={doctorrImage} alt="Bác sĩ phục hồi chức năng" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px' }} />
                  </div>
                  <div className="floating-stat-card floating-stat-card-1">
                    <div className="floating-stat-icon">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                    </div>
                    <div>
                      <div className="floating-stat-num">1.200+</div>
                      <div className="floating-stat-label">Khách hàng hài lòng</div>
                    </div>
                  </div>
                  <div className="floating-stat-card floating-stat-card-2">
                    <div className="floating-stat-icon">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
                    </div>
                    <div>
                      <div className="floating-stat-num">4.9 / 5</div>
                      <div className="floating-stat-label">Đánh giá trung bình</div>
                    </div>
                  </div>
                  <div className="why-dot-pattern" aria-hidden="true" />
                </div>
              </div>

              <div className="why-right">
                <div className="why-header landing-reveal">
                  <div className="landing-section-tag">Lý do chọn chúng tôi</div>
                  <h2 id="why-heading" className="landing-section-title">
                    Tại sao nên chọn
                    <br />
                    dịch vụ của chúng tôi?
                  </h2>
                  <p className="landing-section-desc">
                    Chúng tôi cam kết mang đến dịch vụ phục hồi chức năng chuyên nghiệp, tận tâm ngay tại nhà bạn — giúp bạn hồi phục nhanh hơn trong không gian quen thuộc và an toàn nhất.
                  </p>
                </div>

                <div className="reasons-grid">
                  {[
                    { delay: 'landing-reveal-d1', icon: 'pulse', title: 'Chuyên gia hàng đầu', desc: 'Đội ngũ bác sĩ, kỹ thuật viên được đào tạo bài bản, có chứng chỉ hành nghề và nhiều năm kinh nghiệm điều trị tại nhà.' },
                    { delay: 'landing-reveal-d2', icon: 'home', title: 'Điều trị tại nhà', desc: 'Không cần di chuyển, nhân viên đến tận nhà đúng giờ. Phù hợp cho người cao tuổi, sau phẫu thuật hoặc khó di chuyển.' },
                    { delay: 'landing-reveal-d3', icon: 'calendar', title: 'Theo dõi tiến độ', desc: 'Hệ thống theo dõi liệu trình 10 buổi trực tuyến. Xem ghi chú từng buổi và báo cáo phục hồi chi tiết sau khi hoàn thành.' },
                    { delay: 'landing-reveal-d4', icon: 'shield', title: 'An toàn & uy tín', desc: 'Quy trình điều trị chuẩn hóa. Mọi nhân viên đều được kiểm tra lý lịch trước khi được phái đến nhà khách hàng.' },
                  ].map((r) => (
                    <div key={r.title} className={`reason-item landing-reveal ${r.delay}`}>
                      <div className="reason-icon-wrap">
                        {r.icon === 'pulse' && (
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
                        )}
                        {r.icon === 'home' && (
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
                        )}
                        {r.icon === 'calendar' && (
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                        )}
                        {r.icon === 'shield' && (
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                        )}
                      </div>
                      <div className="reason-title">{r.title}</div>
                      <p className="reason-desc">{r.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="stats-section home-stats-strip" aria-label="Thống kê">
          <div className="landing-container">
            <div className="stats-grid-home">
              {[
                { big: '1.200', suffix: '+', desc: 'Khách hàng đã điều trị', delay: '' },
                { big: '14', suffix: '+', desc: 'Tỉnh thành miền Bắc', delay: 'landing-reveal-d1' },
                { big: '98', suffix: '%', desc: 'Khách hàng hài lòng', delay: 'landing-reveal-d2' },
                { big: '4.9', suffix: '★', desc: 'Điểm đánh giá trung bình', delay: 'landing-reveal-d3' },
              ].map((s) => (
                <div key={s.desc} className={`stat-item-home landing-reveal ${s.delay}`}>
                  <div className="stat-big-home">
                    {s.big}
                    <span>{s.suffix}</span>
                  </div>
                  <div className="stat-desc-home">{s.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="process-section" aria-labelledby="process-heading">
          <div className="landing-container">
            <div className="process-header landing-reveal">
              <div className="landing-section-tag landing-section-tag-center">Quy trình</div>
              <h2 id="process-heading" className="landing-section-title">
                Đặt lịch dễ dàng trong 4 bước
              </h2>
              <p className="landing-section-desc landing-section-desc-center">
                Không cần đăng ký tài khoản. Chỉ cần điền form, chúng tôi lo phần còn lại.
              </p>
            </div>

            <div className="steps-wrap">
              {[
                { n: '1', title: 'Điền form đặt lịch', desc: 'Nhập số điện thoại, địa chỉ và mô tả tình trạng sức khỏe. Hệ thống tự điền sẵn nếu bạn đã từng đặt trước đó.', delay: 'landing-reveal-d1' },
                { n: '2', title: 'Xác nhận & thanh toán', desc: 'Thanh toán ngay qua VNPay / MoMo hoặc chờ nhân viên liên hệ xác nhận rồi mới thanh toán.', delay: 'landing-reveal-d2' },
                { n: '3', title: 'Nhân viên liên hệ', desc: 'Chuyên viên gọi điện thống nhất lịch điều trị. Bạn nhận SMS xác nhận lịch cụ thể từng buổi.', delay: 'landing-reveal-d3' },
                { n: '4', title: 'Điều trị tại nhà', desc: 'Nhân viên đến đúng giờ. Theo dõi tiến độ và đọc báo cáo phục hồi trên web.', delay: 'landing-reveal-d4' },
              ].map((step) => (
                <div key={step.n} className={`step-card landing-reveal ${step.delay}`}>
                  <div className="step-num">{step.n}</div>
                  <div className="step-title">{step.title}</div>
                  <p className="step-desc">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="library-section" aria-labelledby="library-heading">
          <div className="landing-container">
            <div className="library-header landing-reveal">
              <div className="library-header-left">
                <div className="landing-section-tag">Thư viện</div>
                <h2 id="library-heading" className="landing-section-title">
                  Bài tập phục hồi chức năng
                </h2>
                <p className="landing-section-desc">
                  Tổng hợp các bài tập chuẩn y khoa, hướng dẫn bởi chuyên gia. Hỗ trợ luyện tập giữa các buổi điều trị tại nhà (giao diện mẫu).
                </p>
              </div>
              <a href="#booking" className="landing-btn-outline">
                Xem tất cả
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
              </a>
            </div>

            <div className="cat-tabs landing-reveal">
              {LANDING_LIBRARY_TABS.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  className={`cat-tab ${libraryTab === i ? 'active' : ''}`}
                  onClick={() => setLibraryTab(i)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="exercise-grid">
              {LANDING_EXERCISES.map((ex, i) => (
                <article key={ex.title} className={`ex-card landing-reveal landing-reveal-d${(i % 3) + 1}`}>
                  <div className="ex-thumb">
                    <div className={`ex-thumb-bg ${ex.grad}`}>
                      <img src={doctorImage} alt={ex.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <div className="ex-play">
                      <div className="ex-play-btn" aria-hidden="true">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3" /></svg>
                      </div>
                    </div>
                    {ex.badges.length > 0 && (
                      <div className="ex-badges">
                        {ex.badges.map((b) => (
                          <span key={b.label} className={`ex-badge ${b.cls}`}>
                            {b.label}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="ex-duration">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                      {ex.duration}
                    </div>
                  </div>
                  <div className="ex-body">
                    <div className="ex-category">{ex.category}</div>
                    <h3 className="ex-title">{ex.title}</h3>
                    <p className="ex-desc">{ex.desc}</p>
                    <div className="ex-footer">
                      <div className="ex-level">
                        <div className="ex-dots">
                          {[0, 1, 2].map((j) => (
                            <div key={j} className={`ex-dot ${ex.levelDots[j] ? 'filled' : ''}`} />
                          ))}
                        </div>
                        <span className="ex-level-text">{ex.levelText}</span>
                      </div>
                      <div className="ex-parts">
                        {ex.parts.map((p) => (
                          <span key={p} className="ex-part">
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="load-more-wrap landing-reveal">
              <button type="button" className="landing-load-more-btn" onClick={() => document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })}>
                Xem thêm bài tập
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
              </button>
            </div>
          </div>
        </section>
      </div>

      <main>
        <section className="services-section" id="booking">
          <h2>Dịch vụ của chúng tôi</h2>

          {loading && <div className="loading">Đang tải dịch vụ...</div>}

          {!loading && loadError && (
            <div className="error-banner">
              <strong>Không tải được dịch vụ.</strong>
              <p>{loadError}</p>
            </div>
          )}

          {!loading && !loadError && services.length === 0 && (
            <div className="loading">Chưa có dịch vụ nào.</div>
          )}

          {!loading && !loadError && services.length > 0 && (
            <div className="services-grid">
              {services.map((service) => {
                const minPrice = service.min_price_per_session;
                return (
                  <div key={service.service_id} className="service-card">
                    <h3>{service.name}</h3>
                    <p>{service.description}</p>
                    <p className="meta">
                      {service.default_sessions} buổi · {service.duration_minutes} phút/buổi
                    </p>
                    <p className="price">
                      {minPrice ? `Từ ${formatCurrencyVND(minPrice)}/buổi` : 'Giá liên hệ'}
                    </p>
                    <button
                      className="btn-book"
                      type="button"
                      onClick={() => handleBookClick(service)}
                      disabled={!service.prices || service.prices.length === 0}
                    >
                      Đặt lịch
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <footer className="home-footer" id="guide">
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
          <div id="blog">
            <h5>Liên kết nhanh</h5>
            <p>Đặt lịch tại nhà</p>
            <p>Đội ngũ chuyên gia</p>
          </div>
        </div>
      </footer>

      <div className="float-btns">
        <button
          type="button"
          className="float-btn float-top"
          title="Lên đầu trang"
          onClick={handleScrollTop}
          style={{ opacity: showTopBtn ? 1 : 0, pointerEvents: showTopBtn ? 'auto' : 'none' }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="18 15 12 9 6 15" /></svg>
        </button>
        <a href="tel:1800xxxx" className="float-btn float-call" title="Gọi ngay">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.36 12 19.79 19.79 0 0 1 1.21 3.26 2 2 0 0 1 3.18 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.15a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 15z" /></svg>
        </a>
      </div>

    </div>
  );
}

export default Home;
