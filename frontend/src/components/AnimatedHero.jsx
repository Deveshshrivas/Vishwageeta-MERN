import { useState, useEffect, useRef } from 'react';
import { Container } from 'react-bootstrap';
import PropTypes from 'prop-types';
import './AnimatedHero.scss';

function AnimatedHero({ slides }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const canvasRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(interval);
  }, [slides.length]);

  // Particle Network Animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let corners = [];

    // Corner configuration
    const cornerSize = window.innerWidth < 768 ? 150 : 200;
    const particlesPerCorner = window.innerWidth < 768 ? 8 : 12;

    // Particle class
    class Particle {
      constructor(cornerX, cornerY, cornerWidth, cornerHeight) {
        this.cornerX = cornerX;
        this.cornerY = cornerY;
        this.cornerWidth = cornerWidth;
        this.cornerHeight = cornerHeight;
        this.x = cornerX + Math.random() * cornerWidth;
        this.y = cornerY + Math.random() * cornerHeight;
        this.vx = (Math.random() - 0.5) * 0.3;
        this.vy = (Math.random() - 0.5) * 0.3;
        this.radius = Math.random() * 1.5 + 0.5;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        // Keep particles within their corner bounds
        if (this.x < this.cornerX || this.x > this.cornerX + this.cornerWidth) {
          this.vx *= -1;
          this.x = Math.max(this.cornerX, Math.min(this.x, this.cornerX + this.cornerWidth));
        }
        if (this.y < this.cornerY || this.y > this.cornerY + this.cornerHeight) {
          this.vy *= -1;
          this.y = Math.max(this.cornerY, Math.min(this.y, this.cornerY + this.cornerHeight));
        }
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.fill();
      }
    }

    // Initialize corners with particles
    const initializeCorners = () => {
      corners = [
        // Top-left
        {
          x: 0,
          y: 0,
          width: cornerSize,
          height: cornerSize,
          particles: []
        },
        // Top-right
        {
          x: canvas.width - cornerSize,
          y: 0,
          width: cornerSize,
          height: cornerSize,
          particles: []
        },
        // Bottom-left
        {
          x: 0,
          y: canvas.height - cornerSize,
          width: cornerSize,
          height: cornerSize,
          particles: []
        },
        // Bottom-right
        {
          x: canvas.width - cornerSize,
          y: canvas.height - cornerSize,
          width: cornerSize,
          height: cornerSize,
          particles: []
        }
      ];

      // Create particles for each corner
      corners.forEach(corner => {
        for (let i = 0; i < particlesPerCorner; i++) {
          corner.particles.push(new Particle(corner.x, corner.y, corner.width, corner.height));
        }
      });
    };

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      initializeCorners();
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      corners.forEach(corner => {
        // Update and draw particles
        corner.particles.forEach(particle => {
          particle.update();
          particle.draw();
        });

        // Draw connections within the same corner
        corner.particles.forEach((p1, i) => {
          corner.particles.slice(i + 1).forEach(p2 => {
            const dx = p1.x - p2.x;
            const dy = p1.y - p2.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 80) {
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.strokeStyle = `rgba(255, 255, 255, ${0.3 * (1 - distance / 80)})`;
              ctx.lineWidth = 0.5;
              ctx.stroke();
            }
          });
        });
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const currentSlideData = slides[currentSlide];

  return (
    <div
      className="animated-hero"
      style={{
        backgroundImage: currentSlideData.backgroundImage
          ? `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${currentSlideData.backgroundImage})`
          : undefined
      }}
    >
      {/* Particle Network Canvas */}
      <canvas ref={canvasRef} className="particle-canvas"></canvas>

      {/* Decorative Dots Pattern */}
      <div className="dots-pattern dots-left"></div>
      <div className="dots-pattern dots-right"></div>

      {/* Background Deity Illustration - Only show if no background image */}
      {!currentSlideData.backgroundImage && (
        <div className="deity-bg"></div>
      )}

      {/* Content */}
      <Container className="hero-content">
        <h1 className="hero-title">{currentSlideData.title}</h1>
        {currentSlideData.subtitle && (
          <p className="hero-subtitle">{currentSlideData.subtitle}</p>
        )}
      </Container>

      {/* Slide Indicators */}
      <div className="slide-indicators">
        {slides.map((_, index) => (
          <button
            key={index}
            className={`indicator ${index === currentSlide ? 'active' : ''}`}
            onClick={() => setCurrentSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

AnimatedHero.propTypes = {
  slides: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string.isRequired,
      subtitle: PropTypes.string,
      backgroundImage: PropTypes.string,
    })
  ).isRequired,
};

export default AnimatedHero;
