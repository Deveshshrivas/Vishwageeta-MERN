import { useEffect, useRef, useState, useCallback, memo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Spinner } from 'react-bootstrap';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import {
  FiChevronLeft, FiChevronRight, FiArrowLeft, FiHome,
  FiZoomIn, FiZoomOut, FiMaximize, FiMinimize, FiMenu,
} from 'react-icons/fi';
import { fetchBookBySlug, clearCurrentBook } from '../features/books/books.slice';
import API from '../utils/api';
import './FlipbookReader.scss';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

const ZOOM_STEP = 0.25;
const MIN_ZOOM  = 0.5;
const MAX_ZOOM  = 3;

// ── Lazy thumbnail — renders only when scrolled into view ─────────────────────
const Thumb = memo(({ pageNum, isActive, onClick }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { rootMargin: '400px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`br-thumb${isActive ? ' br-thumb--active' : ''}`}
      onClick={onClick}
      title={`Page ${pageNum}`}
    >
      <div className="br-thumb-page">
        {visible
          ? <Page pageNumber={pageNum} width={96} renderTextLayer={false} renderAnnotationLayer={false} loading={<div className="br-thumb-blank" />} error={<div className="br-thumb-blank" />} />
          : <div className="br-thumb-blank" />
        }
      </div>
      <div className="br-thumb-label">{pageNum}</div>
    </div>
  );
});

export default function FlipbookReader() {
  const { id: slug } = useParams();
  const navigate     = useNavigate();
  const dispatch     = useDispatch();

  const { currentBook: book, currentBookStatus } = useSelector(s => s.books);

  const [pdfUrl,       setPdfUrl]       = useState(null);
  const [numPages,     setNumPages]     = useState(null);
  const [currentPage,  setCurrentPage]  = useState(1);
  const [zoom,         setZoom]         = useState(1);
  const [pageInput,    setPageInput]    = useState('1');
  const [loadError,    setLoadError]    = useState(null);
  const [fetchingPdf,  setFetchingPdf]  = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sidebarOpen,  setSidebarOpen]  = useState(true);

  // scroll active thumb into view whenever sidebar opens
  const prevSidebarOpen = useRef(false);
  useEffect(() => {
    if (sidebarOpen && !prevSidebarOpen.current) {
      setTimeout(() => {
        thumbEls.current[currentPage]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }, 80);
    }
    prevSidebarOpen.current = sidebarOpen;
  }, [sidebarOpen, currentPage]);
  const [viewerSize,   setViewerSize]   = useState({ w: 0, h: 0 });

  const blobUrlRef  = useRef(null);
  const viewerRef   = useRef(null);
  const thumbEls    = useRef({});
  const pinchRef    = useRef(null);
  const swipeRef    = useRef(null);

  const loading = currentBookStatus === 'idle' || currentBookStatus === 'loading';
  const isMobile = viewerSize.w > 0 ? viewerSize.w < 600 : window.innerWidth < 600;

  // ── Measure viewer ─────────────────────────────────────────────────────────
  useEffect(() => {
    const el = viewerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) =>
      setViewerSize({ w: e.contentRect.width, h: e.contentRect.height })
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // ── Load book ──────────────────────────────────────────────────────────────
  useEffect(() => {
    window.history.replaceState(null, '', window.location.href);
    dispatch(fetchBookBySlug(slug));
    return () => {
      dispatch(clearCurrentBook());
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    };
  }, [slug, dispatch]);

  useEffect(() => {
    if (currentBookStatus === 'failed') navigate('/books');
  }, [currentBookStatus, navigate]);

  // ── Fetch PDF blob ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!book) return;
    (async () => {
      setFetchingPdf(true);
      setLoadError(null);
      try {
        const { data: td } = await API.get(`/books/${book.slug}/pdf-token`);
        const { data: pd } = await API.get(`/books/${book.slug}/pdf`, {
          params: { token: td.token }, responseType: 'blob',
        });
        const url = URL.createObjectURL(pd);
        blobUrlRef.current = url;
        setPdfUrl(url);
      } catch (err) {
        setLoadError(err.response?.data?.message || 'Failed to load PDF');
      } finally {
        setFetchingPdf(false);
      }
    })();
  }, [book]);

  // ── Navigation ─────────────────────────────────────────────────────────────
  const goTo = useCallback((p) => {
    if (!numPages) return;
    const c = Math.max(1, Math.min(numPages, p));
    setCurrentPage(c);
    setPageInput(String(c));
    viewerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      thumbEls.current[c]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, 60);
  }, [numPages]);

  const prev = useCallback(() => goTo(currentPage - 1), [currentPage, goTo]);
  const next = useCallback(() => goTo(currentPage + 1), [currentPage, goTo]);

  // ── Keyboard ───────────────────────────────────────────────────────────────
  useEffect(() => {
    const h = (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next();
      if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   prev();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [next, prev]);

  // ── Touch: swipe + pinch ───────────────────────────────────────────────────
  const onTouchStart = (e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = { dist: Math.hypot(dx, dy), zoom };
    } else {
      swipeRef.current = e.touches[0].clientX;
    }
  };

  const onTouchMove = (e) => {
    if (e.touches.length === 2 && pinchRef.current) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const newZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM,
        +(pinchRef.current.zoom * (Math.hypot(dx, dy) / pinchRef.current.dist)).toFixed(2)
      ));
      setZoom(newZoom);
    }
  };

  const onTouchEnd = (e) => {
    if (pinchRef.current) { pinchRef.current = null; return; }
    if (swipeRef.current === null) return;
    const dx = e.changedTouches[0].clientX - swipeRef.current;
    if (Math.abs(dx) > 50) dx < 0 ? next() : prev();
    swipeRef.current = null;
  };

  // ── Zoom ───────────────────────────────────────────────────────────────────
  const zoomIn    = () => setZoom(z => Math.min(MAX_ZOOM, +(z + ZOOM_STEP).toFixed(2)));
  const zoomOut   = () => setZoom(z => Math.max(MIN_ZOOM, +(z - ZOOM_STEP).toFixed(2)));
  const resetZoom = () => setZoom(1);

  // ── Fullscreen ─────────────────────────────────────────────────────────────
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  };
  useEffect(() => {
    const h = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', h);
    return () => document.removeEventListener('fullscreenchange', h);
  }, []);

  // ── Page input ─────────────────────────────────────────────────────────────
  const applyPageInput = () => {
    const n = parseInt(pageInput, 10);
    if (!isNaN(n)) goTo(n); else setPageInput(String(currentPage));
  };

  // ── Page render width — fit to viewer, no scroll at zoom=1 ────────────────
  const vw = viewerSize.w || window.innerWidth;
  const vh = viewerSize.h || window.innerHeight - 100;
  // on desktop subtract arrow gutters; on mobile use full width
  const gutters   = isMobile ? 12 : 96;
  const fitW      = vw - gutters;
  const fitH      = vh - 24;
  const baseWidth = Math.min(fitW, fitH * 0.707); // 0.707 = A4 portrait ratio
  const pageWidth = Math.max(100, baseWidth * zoom);
  const isZoomed  = zoom > 1;

  // ── Loading / error ────────────────────────────────────────────────────────
  if (loading || fetchingPdf) return (
    <div className="br-loading">
      <Spinner animation="border" variant="warning" />
      <p className="mt-3 text-muted">{loading ? 'Loading book…' : 'Preparing PDF…'}</p>
    </div>
  );
  if (loadError) return (
    <div className="br-loading">
      <p className="text-danger mb-3">{loadError}</p>
      <Link to="/books" className="btn btn-sm btn-outline-secondary">← Back to Books</Link>
    </div>
  );
  if (!book || !pdfUrl) return (
    <div className="br-loading">
      <p className="text-muted">Book not available.</p>
      <Link to="/books" className="btn btn-sm btn-outline-secondary mt-3">← Back to Books</Link>
    </div>
  );

  const pages = numPages ? Array.from({ length: numPages }, (_, i) => i + 1) : [];
  // on mobile, sidebar becomes an overlay panel
  const showSidebar = sidebarOpen && !isMobile;
  const showMobilePanel = sidebarOpen && isMobile;

  return (
    <div className="br-shell" onContextMenu={e => e.preventDefault()}>

      {/* ── Topbar ── */}
      <div className="br-topbar">
        <div className="br-topbar-left">
          <button
            className={`br-icon-btn${sidebarOpen ? ' br-icon-btn--active' : ''}`}
            onClick={() => setSidebarOpen(o => !o)}
            title="Toggle thumbnails"
          >
            <FiMenu size={16} />
          </button>
          <Link to="/books" className="br-icon-btn" title="Back to Books"><FiArrowLeft size={16} /></Link>
          <Link to="/"      className="br-icon-btn" title="Home"><FiHome size={16} /></Link>
        </div>
        <div className="br-topbar-center">
          <span className="br-book-title">{book.title}</span>
          <span className="br-book-meta">{book.author}</span>
        </div>
        <div className="br-topbar-right">
          <img src="/images/wb_logo1.png" alt="logo" className="br-logo" />
        </div>
      </div>

      {/* ── Body ── */}
      <div className="br-body">

        {/* Desktop sidebar — always mounted, hidden via CSS when closed */}
        <div className={`br-sidebar${showSidebar ? '' : ' br-sidebar--hidden'}`}>
          <Document file={pdfUrl} loading={null} error={null}>
            {pages.map(n => (
              <div key={n} ref={el => { thumbEls.current[n] = el; }}>
                <Thumb pageNum={n} isActive={n === currentPage} onClick={() => goTo(n)} />
              </div>
            ))}
          </Document>
        </div>

        {/* Viewer */}
        <div
          className={`br-viewer${isZoomed ? ' br-viewer--zoomed' : ''}`}
          ref={viewerRef}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          {!isMobile && (
            <>
              <button className="br-arrow br-arrow--left"  onClick={prev} disabled={currentPage === 1}        aria-label="Prev"><FiChevronLeft  size={26} /></button>
              <button className="br-arrow br-arrow--right" onClick={next} disabled={currentPage === numPages} aria-label="Next"><FiChevronRight size={26} /></button>
            </>
          )}

          <div className="br-page-wrap">
            <Document
              file={pdfUrl}
              onLoadSuccess={({ numPages: n }) => { setNumPages(n); setCurrentPage(1); setPageInput('1'); }}
              onLoadError={() => setLoadError('Failed to render PDF')}
              loading={<div className="br-doc-spinner"><Spinner animation="border" variant="light" /></div>}
            >
              <Page
                pageNumber={currentPage}
                width={pageWidth}
                renderTextLayer={false}
                renderAnnotationLayer={false}
                loading={<div className="br-doc-spinner"><Spinner animation="border" size="sm" variant="light" /></div>}
              />
            </Document>
          </div>
        </div>

        {/* Mobile sidebar panel — always mounted when pdfUrl exists, shown/hidden via CSS */}
        {isMobile && pdfUrl && (
          <>
            <div
              className={`br-mobile-backdrop${showMobilePanel ? '' : ' br-mobile-backdrop--hidden'}`}
              onClick={() => setSidebarOpen(false)}
            />
            <div className={`br-mobile-sidebar${showMobilePanel ? '' : ' br-mobile-sidebar--hidden'}`}>
              <Document file={pdfUrl} loading={null} error={null}>
                {pages.map(n => (
                  <div key={n} ref={el => { thumbEls.current[n] = el; }}>
                    <Thumb pageNum={n} isActive={n === currentPage} onClick={() => { goTo(n); setSidebarOpen(false); }} />
                  </div>
                ))}
              </Document>
            </div>
          </>
        )}
      </div>

      {/* ── Toolbar ── */}
      <div className="br-toolbar">
        <button className="br-tb-btn" onClick={prev} disabled={currentPage === 1} title="Previous">
          <FiChevronLeft size={16} />
        </button>

        <div className="br-page-form">
          <input
            className="br-page-input"
            type="number"
            value={pageInput}
            min={1}
            max={numPages || 1}
            onChange={e => setPageInput(e.target.value)}
            onBlur={applyPageInput}
            onKeyDown={e => e.key === 'Enter' && applyPageInput()}
            onFocus={e => e.target.select()}
          />
          <span className="br-page-sep">/ {numPages || '—'}</span>
        </div>

        <button className="br-tb-btn" onClick={next} disabled={currentPage === numPages} title="Next">
          <FiChevronRight size={16} />
        </button>

        <div className="br-tb-divider" />

        <button className="br-tb-btn" onClick={zoomOut} disabled={zoom <= MIN_ZOOM} title="Zoom out"><FiZoomOut size={15} /></button>
        <button className="br-tb-zoom-label" onClick={resetZoom} title="Reset zoom">{Math.round(zoom * 100)}%</button>
        <button className="br-tb-btn" onClick={zoomIn}  disabled={zoom >= MAX_ZOOM} title="Zoom in"><FiZoomIn  size={15} /></button>

        <div className="br-tb-divider" />

        <button className="br-tb-btn" onClick={toggleFullscreen} title="Fullscreen">
          {isFullscreen ? <FiMinimize size={15} /> : <FiMaximize size={15} />}
        </button>
      </div>

    </div>
  );
}
