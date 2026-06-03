import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { FaBullhorn } from 'react-icons/fa';
import "./NewsTicker.scss";

const defaultNews = [
  { text: 'Click Here to Contribute to Vishwageeta HQ.', link: '/donate' },
  { text: 'Download Vishwageeta E-Book Android Mobile Application.', link: '' },
  { text: 'New Batch for Bhagavad Gita Online Classes Starting Soon.', link: '/gita-classes' },
  { text: 'Register Now for Annual Spiritual Retreat 2025.', link: '/events' },
  { text: 'Join Our Sanskrit Learning Program - Enroll Today!', link: '' },
];

function normalizeItems(items) {
  return items.map((item) =>
    typeof item === 'string' ? { text: item, link: '' } : item
  );
}

function TickerItem({ item, marqueeRef }) {
  const handlers = {
    onMouseEnter: () => marqueeRef.current?.stop(),
    onMouseLeave: () => marqueeRef.current?.start(),
  };

  const inner = (
    <>
      <span className="new-badge">NEW</span>
      <span className="ticker-item__text">{item.text}</span>
      <span className="ticker-item__sep">•</span>
    </>
  );

  if (item.link) {
    const isExternal = item.link.startsWith('http');
    return isExternal ? (
      <a className="ticker-item" href={item.link} target="_blank" rel="noopener noreferrer" {...handlers}>
        {inner}
      </a>
    ) : (
      <Link className="ticker-item" to={item.link} {...handlers}>
        {inner}
      </Link>
    );
  }
  return <span className="ticker-item" {...handlers}>{inner}</span>;
}

function NewsTicker({ items }) {
  const raw = items && items.length > 0 ? items : defaultNews;
  const news = normalizeItems(raw);
  const marqueeRef = useRef(null);

  return (
    <div className="news-ticker-wrapper">
      <span className="news-ticker-wrapper__label">
        <FaBullhorn size={13} />
      </span>
      {/* eslint-disable-next-line jsx-a11y/no-distracting-elements */}
      <marquee
        ref={marqueeRef}
        className="news-ticker-marquee"
        behavior="scroll"
        direction="left"
        scrollamount="5"
      >
        {news.map((item, i) => (
          <TickerItem key={i} item={item} marqueeRef={marqueeRef} />
        ))}
      </marquee>
    </div>
  );
}

export default NewsTicker;
