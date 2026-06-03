import { Container, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';

function HeroBanner({ 
  title, 
  subtitle, 
  backgroundImage, 
  primaryButton, 
  secondaryButton,
  height = '400px'
}) {
  const bannerStyle = {
    backgroundImage: backgroundImage ? `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${backgroundImage})` : 'linear-gradient(135deg, #007d6f 0%, #005a50 100%)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    minHeight: height,
    display: 'flex',
    alignItems: 'center',
    color: 'white',
    position: 'relative'
  };

  return (
    <div style={bannerStyle}>
      <Container>
        <div className="text-center">
          <h1 className="display-3 fw-bold mb-4" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
            {title}
          </h1>
          {subtitle && (
            <p className="lead mb-4" style={{ fontSize: '1.5rem', textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}>
              {subtitle}
            </p>
          )}
          <div className="d-flex gap-3 justify-content-center flex-wrap">
            {primaryButton && (
              <Button 
                as={Link} 
                to={primaryButton.link}
                size="lg"
                style={{ 
                  backgroundColor: '#D4A017', 
                  border: 'none',
                  padding: '12px 40px',
                  fontSize: '1.1rem'
                }}
              >
                {primaryButton.text}
              </Button>
            )}
            {secondaryButton && (
              <Button 
                as={Link} 
                to={secondaryButton.link}
                size="lg"
                variant="outline-light"
                style={{ 
                  padding: '12px 40px',
                  fontSize: '1.1rem',
                  borderWidth: '2px'
                }}
              >
                {secondaryButton.text}
              </Button>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}

HeroBanner.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  backgroundImage: PropTypes.string,
  primaryButton: PropTypes.shape({
    text: PropTypes.string.isRequired,
    link: PropTypes.string.isRequired
  }),
  secondaryButton: PropTypes.shape({
    text: PropTypes.string.isRequired,
    link: PropTypes.string.isRequired
  }),
  height: PropTypes.string
};

export default HeroBanner;
