import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const CONTACT = {
  whatsapp: 'https://wa.me/254759829820',
  email: 'kimuramaina@gmail.com',
  phone: ' +254 759 829820',
  office: 'Westlands, Nairobi, Kenya',
};

const LOGO = '/logo.png'; // put logo.png in your public/ folder

const IMAGES = { about: { src: 'wakili.jpeg', alt: 'Portrait of Kevin Titus Wamae', tone: '#4A2E1E' }, help: null };

// Hero slideshow: put image paths in src. Leave null to show a placeholder.
const SLIDES = [
  { src: '1.jpg', alt: 'Portrait of Kevin Titus Wamae', tone: '#3A2417' },
  { src: '2.jpg', alt: 'Nairobi commercial district', tone: '#3A2417' },
  { src: '3.jpg', alt: 'Boardroom consultation', tone: '#52352A' },
  { src: '4.jpg', alt: 'Global mobility and enterprise', tone: '#3A2417' },
  { src: '5.jpg', alt: 'Global mobility and enterprise', tone: '#3A2417' },
  { src: '6.jpg', alt: 'Global mobility and enterprise', tone: '#2F1D13' },
];
const SLIDE_MS = 6000; // time each slide stays
const FADE_MS = 1200; // crossfade length

const PRACTICE_AREAS = [
  {
    title: 'Corporate, Commercial & Regulatory Advisory',
    body: [
      'My practice supports corporate entities and individual founders through every stage of the business lifecycle, from initial set-up, licensing and regulatory strategy to company secretarial services and tax structuring.',
      'On the commercial side, I draft and negotiate employment contracts, service agreements, joint venture frameworks, and intercompany loan and trade arrangements. For regional expansion, I advise on cross-border taxation, investment laws, corporate governance and multi-jurisdictional compliance.',
      'I advise on establishing, structuring and operating a compliant business in Kenya and across the region.',
    ],
  },
  {
    title: 'Tax & International Business Advisory',
    body: [
      'I advise on Kenya’s tax regime, including corporate tax planning, transfer pricing, indirect taxes and tax dispute resolution.',
      'My work also covers cross-border structuring, investment entry strategies and compliance with global tax frameworks.',
      'I advise on optimising tax efficiency while maintaining full compliance.',
    ],
  },
  {
    title: 'Immigration & Global Mobility',
    body: [
      'I assist individuals, families and corporations with Kenya’s immigration and residence frameworks, including work permits, dependant passes, permanent residency and citizenship matters.',
      'For multinationals and expatriates, I provide end-to-end support on cross-border movement, talent relocation and compliance audits.',
      'I advise on securing lawful entry, residence and work status in Kenya with efficient, compliant processes.',
    ],
  },
  {
    title: 'Estate & Trust Law',
    body: [
      'My practice provides discreet, forward-thinking advisory services to individuals, families and family-owned enterprises across local and international jurisdictions, covering estate and succession planning, family business governance, and charitable and estate-planning trusts, including Real Estate Investment Trusts (REITs).',
      'I advise on acquiring, structuring, protecting and transitioning wealth in line with your legacy objectives.',
    ],
  },
  {
    title: 'Dispute Resolution',
    body: [
      'I represent clients in litigation, arbitration and mediation before superior courts and arbitral tribunals, across commercial, constitutional, administrative and contractual disputes.',
      'I advise on resolving disputes efficiently while protecting your interests, reputation and commercial relationships.',
    ],
  },
];

const CLIENTS = [
  'Kenyan founders and established businesses',
  'Foreign investors and multinationals entering or expanding in Kenya',
  'Expatriates and relocating families',
  'Family offices and high-net-worth individuals on private wealth, estate and succession matters',
];

const NAV_LINKS = [
  ['About', '#about'],
  ['Practice Areas', '#practice-areas'],
  ['Clients I Advise', '#clients'],
  ['Insights', '/blog'],
  ['Contact', '#contact'],
];

const WRAP = 'mx-auto w-full max-w-[1120px] px-4 sm:px-6';
const SERIF = "font-['Fraunces',Georgia,serif] font-medium";
const BTN =
  'inline-block bg-[#B5470C] hover:bg-[#913809] active:bg-[#7A2F07] text-white px-5 py-3 sm:px-6 text-sm font-semibold transition-colors text-center';
const BTN_GHOST =
  'inline-block border border-white/50 hover:bg-white/10 active:bg-white/15 text-white px-5 py-3 sm:px-6 text-sm font-semibold transition-colors text-center';
const H2 = `${SERIF} text-2xl sm:text-3xl leading-tight text-[#2A1810]`;
const SECTION = 'py-12 sm:py-16 md:py-24';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Slot({ src, alt, label, tone, eager = false }) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true);
  }, [src]);

  if (!src) {
    return (
      <div
        role="img"
        aria-label={alt}
        style={tone ? { background: tone } : undefined}
        className="flex h-full w-full items-center justify-center bg-[#4A2E1E] p-4 text-center text-[13px] text-[#E8D9C8]"
      >
        {label}
      </div>
    );
  }
  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : 'auto'}
      onLoad={() => setLoaded(true)}
      className={`block h-full w-full object-cover transition-opacity duration-700 motion-reduce:transition-none ${
        loaded ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
}

// Fades and lifts content in once: on scroll into view, or straight away with `immediate`.
function Reveal({ as: Tag = 'div', delay = 0, immediate = false, className = '', children }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setShown(true);
      return undefined;
    }
    if (immediate) {
      const id = setTimeout(() => setShown(true), 60);
      return () => clearTimeout(id);
    }
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [immediate]);

  return (
    <Tag
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none ${
        shown ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
      } ${className}`}
    >
      {children}
    </Tag>
  );
}

export default function ClientHomepage() {
  const [slide, setSlide] = useState(0);
  const [prevSlide, setPrevSlide] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openAreas, setOpenAreas] = useState({});
  const [ready, setReady] = useState(false);
  const reduceMotion = prefersReducedMotion();

  useEffect(() => {
    if (document.readyState === 'complete') {
      setReady(true);
      return undefined;
    }
    const onLoad = () => setReady(true);
    window.addEventListener('load', onLoad);
    return () => window.removeEventListener('load', onLoad);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const make = (rel, href, crossOrigin) => {
      const el = document.createElement('link');
      el.rel = rel;
      el.href = href;
      if (crossOrigin) el.crossOrigin = '';
      document.head.appendChild(el);
      return el;
    };
    const links = [
      make('preconnect', 'https://fonts.googleapis.com'),
      make('preconnect', 'https://fonts.gstatic.com', true),
      make(
        'stylesheet',
        'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Fraunces:ital,opsz,wght@0,9..144,500;1,9..144,400&display=swap'
      ),
    ];
    return () => links.forEach((l) => l.remove());
  }, []);

  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(id);
  }, []);

  const goTo = (next) => {
    if (next === slide) return;
    setPrevSlide(slide);
    setSlide(next);
  };

  useEffect(() => {
    if (paused || reduceMotion) return undefined;
    const t = setTimeout(() => goTo((slide + 1) % SLIDES.length), SLIDE_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slide, paused]);

  const solidHeader = scrolled || menuOpen;

  return (
    <div className="min-h-screen bg-white pb-[72px] font-['DM_Sans',system-ui,sans-serif] leading-relaxed text-[#2B2118] md:pb-0">
      {/* Header */}
      <header
        className={`fixed inset-x-0 top-0 z-20 border-b transition-all duration-300 ${
          solidHeader
            ? 'border-[#4A2E1E] bg-[#2A1810]'
            : 'border-transparent bg-transparent'
        }`}
      >
        <div className={`${WRAP} flex h-[72px] items-center justify-between gap-4 sm:gap-6`}>
          <Link to="/" onClick={() => setMenuOpen(false)} className="flex min-w-0 items-center gap-3 leading-tight sm:gap-3.5">
            <img
              src={LOGO}
              alt=""
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className="h-10 w-auto flex-none rounded-3xl bg-white p-1 sm:h-11"
            />
            <div className="truncate">
              <b className={`${SERIF} block truncate text-lg text-white sm:text-xl`}>Kevin Titus Wamae</b>
              <span className="block truncate text-[11px] text-[#D9C5AE] sm:text-xs">Advocate of the High Court of Kenya</span>
            </div>
          </Link>

          <nav aria-label="Main" className="hidden gap-7 text-[15px] text-[#EDE4D8] md:flex">
            {NAV_LINKS.map(([label, href]) => (
              <Link
                key={label}
                to={href}
                className="relative py-1 transition-colors after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:origin-left after:scale-x-0 after:bg-[#B5470C] after:transition-transform after:duration-300 hover:text-white hover:after:scale-x-100"
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-5 md:flex">
            <Link to="/login" className="text-[13px] text-[#B9AB99] hover:text-white">
              Counsel Login
            </Link>
            <a href="#contact" className={BTN}>
              Book Consultation
            </a>
          </div>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-10 w-10 flex-none items-center justify-center text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B5470C] md:hidden"
          >
            {menuOpen ? (
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>

        {menuOpen && (
          <nav
            id="mobile-nav"
            aria-label="Mobile Navigation"
            className="border-t border-[#4A2E1E] bg-[#2A1810] px-4 pb-6 pt-3 md:hidden"
          >
            <ul className="divide-y divide-[#4A2E1E]/60 text-base text-[#EDE4D8]">
              {NAV_LINKS.map(([label, href]) => (
                <li key={label}>
                  <a
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    className="block py-3.5 hover:text-white"
                  >
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="block py-3.5 text-sm text-[#D9C5AE] hover:text-white"
                >
                  Counsel Login
                </Link>
              </li>
            </ul>
            <a
              href="#contact"
              onClick={() => setMenuOpen(false)}
              className={`${BTN} mt-3 block w-full`}
            >
              Book Consultation
            </a>
          </nav>
        )}
      </header>

      {/* Hero slideshow */}
      <section
        className="relative flex min-h-svh items-center overflow-hidden bg-[#2A1810] text-white"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="absolute inset-0 isolate">
          {SLIDES.map((sl, i) => {
            const isActive = i === slide;
            const isPrev = i === prevSlide && !isActive;
            const motion = reduceMotion
              ? undefined
              : isActive || isPrev
                ? {
                    transitionProperty: 'opacity, transform',
                    transitionDuration: `${FADE_MS}ms, ${SLIDE_MS + FADE_MS}ms`,
                    transitionTimingFunction: 'ease-in-out, linear',
                  }
                : { transitionProperty: 'none' };
            const zoomed = !reduceMotion && (isPrev || (isActive && mounted));
            return (
              <div
                key={i}
                aria-hidden={!isActive}
                style={motion}
                className={`absolute inset-0 will-change-transform ${
                  isActive ? 'z-10 opacity-100' : isPrev ? 'z-[5] opacity-100' : 'z-0 opacity-0'
                } ${zoomed ? 'scale-110' : 'scale-100'}`}
              >
                <Slot src={i === 0 || ready ? sl.src : null} alt={sl.alt} tone={sl.tone} eager={i === 0} />
              </div>
            );
          })}
        </div>
        <div className="absolute inset-0 bg-[#2A1810]/80" />
        <div className={`${WRAP} relative pb-24 pt-28 md:pt-32`}>
          <div className="max-w-[620px]">
            <Reveal as="h1" immediate delay={100} className={`${SERIF} max-w-[520px] text-2xl leading-snug sm:text-[32px] sm:leading-tight lg:text-4xl`}>
              Counsel for investment, immigration, tax and private wealth in Kenya.
            </Reveal>
            <Reveal as="p" immediate delay={250} className="mt-4 max-w-[560px] text-[15px] text-[#DCD3C6] sm:mt-5 sm:text-base">
              Advocate of the High Court of Kenya specialising in Investment, Immigration, Tax and
              Trust law. I advise local and foreign clients on establishing, structuring,
              protecting and growing their personal and commercial interests in Kenya.
            </Reveal>
            <Reveal immediate delay={400} className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap">
              <a href="#contact" className={BTN}>Schedule a Consultation</a>
              <a href="#practice-areas" className={BTN_GHOST}>View Practice Areas</a>
            </Reveal>
            <Reveal as="ul" immediate delay={550} className="mt-10 flex flex-col gap-2.5 text-[13px] text-[#E8DCCB] sm:mt-12 sm:flex-row sm:flex-wrap sm:gap-x-7 sm:gap-y-3 sm:text-sm">
              {[
                'Advocate of the High Court of Kenya',
                'Advanced Tax Strategist',
                'Certified Company Secretary (ICS)',
              ].map((c) => (
                <li key={c} className="border-l-2 border-[#B5470C] pl-3.5">{c}</li>
              ))}
            </Reveal>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-6 z-[2] sm:bottom-7">
          <div className={`${WRAP} flex gap-2 sm:gap-2.5`}>
            {SLIDES.map((sl, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Show slide ${i + 1}`}
                onClick={() => goTo(i)}
                className="group cursor-pointer py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span
                  className={`block h-[3px] w-7 sm:w-9 ${
                    i === slide ? 'bg-[#B5470C]' : 'bg-white/35 group-hover:bg-white/60'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Practice areas */}
      <section id="practice-areas" className={`${SECTION} scroll-mt-[72px] border-y border-[#E3D7C6] bg-white`}>
        <div className={WRAP}>
          <Reveal as="h2" className={H2}>Areas of Practice</Reveal>
          <ul className="mt-6 border-b border-[#E3D7C6] sm:mt-10">
            {PRACTICE_AREAS.map((a, idx) => {
              const isOpen = Boolean(openAreas[idx]);
              return (
                <Reveal as="li" key={a.title} className="border-t border-[#E3D7C6]">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`area-${idx}`}
                      onClick={() => setOpenAreas((o) => ({ ...o, [idx]: !o[idx] }))}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#B5470C] sm:gap-6 sm:py-7"
                    >
                      <span className={`${SERIF} text-lg leading-snug text-[#4A2E1E] sm:text-xl md:text-2xl`}>
                        {a.title}
                      </span>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 20 20"
                        className={`h-5 w-5 flex-none text-[#B5470C] transition-transform duration-300 motion-reduce:transition-none sm:h-6 sm:w-6 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M5 8l5 5 5-5" />
                      </svg>
                    </button>
                  </h3>
                  <div
                    id={`area-${idx}`}
                    role="region"
                    aria-label={a.title}
                    className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out motion-reduce:transition-none ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="max-w-[760px] space-y-3 pb-6 text-[15px] sm:pb-8 sm:text-base">
                        {a.body.map((t, i) => (
                          <p
                            key={i}
                            className={
                              i === a.body.length - 1 && a.body.length > 1
                                ? 'font-medium text-[#4A2E1E]'
                                : 'text-[#4A3B2E]'
                            }
                          >
                            {t}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </ul>
          <Reveal className="flex flex-col items-start justify-between gap-4 border-t border-[#E3D7C6] pt-8 sm:flex-row sm:items-center sm:gap-5 sm:pt-10">
            <p className={`${SERIF} text-xl text-[#2A1810] sm:text-[22px]`}>Discuss in Confidence?</p>
            <a href="#contact" className={`${BTN} w-full sm:w-auto`}>Book Consultation</a>
          </Reveal>
        </div>
      </section>

      {/* About */}
      <section id="about" className={`${SECTION} scroll-mt-[72px] bg-[#F7F1E7]`}>
  <div className={`${WRAP} grid items-center gap-0 md:grid-cols-12`}>
    {/* Portrait with offset hairline frame */}
    <Reveal className="relative md:col-span-5">
      <div
        aria-hidden
        className="absolute -bottom-4 -right-4 h-full w-full border border-[#B5470C]/60"
      />
      <div className="relative overflow-hidden bg-[#4A2E1E]">
        <Slot
          src={IMAGES.about.src}
          alt={IMAGES.about.alt}
          label="Portrait (4:5)"
          tone={IMAGES.about.tone}
        />
      </div>
    </Reveal>

    {/* Text panel, overlaps the photo on desktop */}
    <Reveal
      delay={150}
      className="relative z-10 mt-12 bg-[#2A1A12] p-8 shadow-[0_30px_60px_-30px_rgba(42,26,18,0.7)] sm:p-12 md:col-span-7 md:-ml-16 md:mt-0 md:py-16 lg:p-16"
    >
      <div className="flex items-center gap-4">
        <span className="h-px w-10 bg-[#D9A066]" />
        <span className="text-xs font-medium uppercase tracking-[0.3em] text-[#D9A066]">
          About
        </span>
      </div>

      <h2 className={`${SERIF} mt-6 text-3xl leading-tight text-[#F7F1E7] sm:text-4xl lg:text-[44px]`}>
        Measured counsel.
        <span className="block italic text-[#D9A066]">Practical solutions.</span>
      </h2>

      <p className="mt-6 max-w-xl text-base leading-relaxed text-[#E9DFD0]/85 sm:text-lg">
        I am regularly instructed by local and international investors, family offices and
        high-net-worth individuals navigating Kenya’s regulatory, tax and immigration
        frameworks. My practice combines technical excellence with commercial pragmatism,
        focused on clear advice, risk management and practical outcomes.
      </p>

      <ul className="mt-10 grid grid-cols-3 border-t border-[#D9A066]/25 pt-6 text-center text-[11px] uppercase tracking-[0.25em] text-[#D9A066] sm:text-xs">
        <li className="border-r border-[#D9A066]/25">Regulatory</li>
        <li className="border-r border-[#D9A066]/25">Tax</li>
        <li>Immigration</li>
      </ul>
    </Reveal>
  </div>
</section>

      {/* Clients */}
      <section id="clients" className={`${SECTION} scroll-mt-18`}>
        <div className={`${WRAP} grid items-center gap-8 md:grid-cols-2 md:gap-16`}>
          <Reveal className="order-2 md:order-1">
            <h2 className={H2}>Clients I Advise</h2>
            <p className="mt-3 text-base text-[#4A3B2E] sm:mt-4 sm:text-[17px]">I act for:</p>
            <ul className="mt-3 grid gap-2.5 sm:mt-4">
              {CLIENTS.map((c) => (
                <li
                  key={c}
                  className="border border-l-4 border-[#E3D7C6] border-l-[#B5470C] bg-white px-4 py-3 text-[15px] text-[#4A3B2E] sm:px-[18px] sm:py-3.5 sm:text-base"
                >
                  {c}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-base text-[#4A3B2E] sm:text-[17px]">
              Whether the mandate involves corporate structuring, work permits, tax planning or
              complex dispute resolution, the focus remains the same: precise advice and efficient
              execution.
            </p>
          </Reveal>
          <Reveal delay={150} className="order-1 aspect-[4/3] overflow-hidden border border-[#E3D7C6] bg-[#4A2E1E] md:order-2">
            <Slot src="3.jpg" alt="Global mobility" label="Mobility / enterprise (4:3)" />
          </Reveal>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="mt-16 bg-[#2A1810] text-[#D8D0C4] sm:mt-24">
        <div className={WRAP}>
          <div className="-mt-12 mb-6 flex flex-col justify-between gap-6 border border-[#B5470C] bg-[#4A2E1E] p-6 sm:-mt-16 sm:p-9 lg:flex-row lg:items-center">
            <div>
              <h2 className={`${SERIF} max-w-[560px] text-xl leading-snug text-white sm:text-2xl md:text-3xl`}>
                Ready to discuss an investment, relocation or private wealth matter in Kenya?
              </h2>
              <p className="mt-2 text-sm text-[#E8D9C8] sm:text-base">Schedule a strategy call.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href={CONTACT.whatsapp} className={BTN}>Book Consultation</a>
              <a href={`mailto:${CONTACT.email}`} className={BTN_GHOST}>Email</a>
            </div>
          </div>

          <div className="grid gap-8 border-t border-[#6B4A33] pb-12 pt-8 text-sm sm:grid-cols-2 md:grid-cols-4 md:gap-10 md:pb-14 md:pt-6">
            <div>
              <h3 className={`${SERIF} mb-3 text-lg text-white`}>Law Without Borders</h3>
              <p>Kevin Titus Wamae, Advocate of the High Court of Kenya.</p>
            </div>
            <div>
              <h3 className={`${SERIF} mb-3 text-lg text-white`}>Practice Areas</h3>
              <ul className="grid gap-2">
                {PRACTICE_AREAS.map((a) => (
                  <li key={a.title}><a href="#practice-areas" className="hover:text-white">{a.title}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className={`${SERIF} mb-3 text-lg text-white`}>Quick Links</h3>
              <ul className="grid gap-2">
                <li><a href="#about" className="hover:text-white">About</a></li>
                <li><a href="#clients" className="hover:text-white">Clients I Advise</a></li>
                <li><Link to="/login" className="hover:text-white">Counsel Login</Link></li>
              </ul>
            </div>
            <div>
              <h3 className={`${SERIF} mb-3 text-lg text-white`}>Contact</h3>
              <ul className="grid gap-2">
                <li>{CONTACT.office}</li>
                <li><a href={`mailto:${CONTACT.email}`} className="break-all hover:text-white">{CONTACT.email}</a></li>
                <li><a href={CONTACT.whatsapp} className="hover:text-white">{CONTACT.phone} (WhatsApp)</a></li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-[#6B4A33] py-6 text-xs text-[#A89580] sm:flex-row sm:flex-wrap">
            <span>© {new Date().getFullYear()} Kevin Titus Wamae</span>
            <span>Information on this site does not constitute formal legal advice until an engagement letter is executed.</span>
          </div>
        </div>
      </footer>

      {/* Mobile sticky CTA */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#4A2E1E] bg-[#2A1810] px-4 py-3 md:hidden">
        <a href={CONTACT.whatsapp} className={`${BTN} block w-full text-center`}>Book Consultation</a>
      </div>
    </div>
  );
}