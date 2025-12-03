"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Home() {
  const { data: session } = useSession();
  const router = useRouter();
  const [isAnimationPaused, setIsAnimationPaused] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNavScrolled, setIsNavScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsNavScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleAnimation = () => {
    setIsAnimationPaused(!isAnimationPaused);
    document.body.classList.toggle("reduced-animations", !isAnimationPaused);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleLoginClick = () => {
    if (session) {
      router.push("/admin");
    } else {
      router.push("/login");
    }
  };

  const handleLogout = () => {
    signOut({ callbackUrl: "/" });
  };

  return (
    <>
      <nav className={`navbar ${isNavScrolled ? "scrolled" : ""}`} role="navigation" aria-label="Main navigation">
        <div className="nav-container">
          <ul className={`nav-links ${isMobileMenuOpen ? "mobile-open" : ""}`} role="menubar">
            <li role="none"><a href="#home" className="nav-link active" role="menuitem">Home</a></li>
            <li role="none"><a href="#featured-projects" className="nav-link" role="menuitem">Projects</a></li>
            <li role="none"><a href="#works" className="nav-link" role="menuitem">Works</a></li>
            <li role="none"><a href="#about" className="nav-link" role="menuitem">About</a></li>
            <li role="none"><a href="#contact" className="nav-link" role="menuitem">Contact</a></li>
          </ul>
          <div className="nav-profile">
            <div className="profile-img" title="Gary's Profile" aria-label="Gary's profile avatar">G</div>
          </div>
          <div className="nav-actions">
            {session ? (
              <>
                <button className="login-btn admin-btn" onClick={() => router.push("/admin")} aria-label="Go to admin dashboard">
                  <i className="fas fa-cog" aria-hidden="true"></i> Admin
                </button>
                <button className="login-btn logout-btn" onClick={handleLogout} aria-label="Logout">
                  <i className="fas fa-sign-out-alt" aria-hidden="true"></i>
                </button>
              </>
            ) : (
              <button className="login-btn" onClick={handleLoginClick} aria-label="Login to your account">Login</button>
            )}
            <div className="social-icons" role="list" aria-label="Social media links">
              <a href="#" className="social-icon" aria-label="View notifications" title="Notifications" role="listitem">
                <i className="fas fa-bell" aria-hidden="true"></i>
              </a>
              <a href="#" className="social-icon" aria-label="Join our Discord server" title="Discord" role="listitem">
                <i className="fab fa-discord" aria-hidden="true"></i>
              </a>
              <a href="#" className="social-icon" aria-label="Send an email" title="Email" role="listitem">
                <i className="fas fa-envelope" aria-hidden="true"></i>
              </a>
              <a href="#" className="social-icon" aria-label="Visit YouTube channel" title="YouTube" role="listitem">
                <i className="fab fa-youtube" aria-hidden="true"></i>
              </a>
            </div>
          </div>
          <button className={`mobile-menu-toggle ${isMobileMenuOpen ? "active" : ""}`} aria-label="Toggle mobile menu" aria-expanded={isMobileMenuOpen} onClick={toggleMobileMenu}>
            <span className="hamburger-line" aria-hidden="true"></span>
            <span className="hamburger-line" aria-hidden="true"></span>
            <span className="hamburger-line" aria-hidden="true"></span>
          </button>
        </div>
      </nav>

      <main id="main-content">
        <HeroSection isAnimationPaused={isAnimationPaused} toggleAnimation={toggleAnimation} />
        <FeaturedProjectsSection />
        <WorksSection />
        <AboutSection />
        <ContactSection />
      </main>

      <footer className="site-footer" role="contentinfo">
        <div className="container">
          <p>&copy; 2024 Gary&apos;s Portfolio. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}

function HeroSection({ isAnimationPaused, toggleAnimation }: { isAnimationPaused: boolean; toggleAnimation: () => void }) {
  return (
    <section id="home" className="hero-section" aria-labelledby="hero-title">
      <div className="hero-container">
        <div className="hero-content">
          <h1 id="hero-title" className="hero-title">
            <span className="hero-text-line">HI, I&apos;M GARY!</span>
          </h1>
          <div className="hero-tagline">
            <p className="tagline-text">Creative Graphic Designer &amp; Digital Artist</p>
            <p className="tagline-subtitle">Bringing ideas to life through visual storytelling</p>
          </div>
          <div className="skills-showcase" aria-label="Skills overview">
            <div className="skill-category">
              <h3>Design Tools</h3>
              <div className="skill-icons">
                <Link href="/skills/illustrator.html" className="skill-badge adobe" data-skill="illustrator"><i className="fab fa-adobe" aria-hidden="true"></i>Illustrator</Link>
                <Link href="/skills/photoshop.html" className="skill-badge adobe" data-skill="photoshop"><i className="fab fa-adobe" aria-hidden="true"></i>Photoshop</Link>
                <Link href="/skills/after-effects.html" className="skill-badge adobe" data-skill="after-effects"><i className="fab fa-adobe" aria-hidden="true"></i>After Effects</Link>
                <Link href="/skills/premiere-pro.html" className="skill-badge adobe" data-skill="premiere-pro"><i className="fab fa-adobe" aria-hidden="true"></i>Premiere Pro</Link>
                <Link href="/skills/indesign.html" className="skill-badge adobe" data-skill="indesign"><i className="fab fa-adobe" aria-hidden="true"></i>InDesign</Link>
              </div>
            </div>
            <div className="skill-category">
              <h3>Technical Skills</h3>
              <div className="skill-icons">
                <Link href="/skills/python.html" className="skill-badge code" data-skill="python"><i className="fab fa-python" aria-hidden="true"></i>Python</Link>
                <Link href="/skills/html-css.html" className="skill-badge code" data-skill="html-css"><i className="fab fa-html5" aria-hidden="true"></i>HTML/CSS</Link>
                <Link href="/skills/java.html" className="skill-badge code" data-skill="java"><i className="fab fa-java" aria-hidden="true"></i>Java</Link>
              </div>
            </div>
            <div className="skill-category">
              <h3>Creative Abilities</h3>
              <div className="skill-icons">
                <Link href="/skills/photography.html" className="skill-badge creative" data-skill="photography"><i className="fas fa-camera" aria-hidden="true"></i>Photography</Link>
                <Link href="/skills/videography.html" className="skill-badge creative" data-skill="videography"><i className="fas fa-video" aria-hidden="true"></i>Videography</Link>
                <Link href="/skills/music-composition.html" className="skill-badge creative" data-skill="music"><i className="fas fa-music" aria-hidden="true"></i>Music Composition</Link>
              </div>
            </div>
          </div>
          <div className="achievement-metrics" aria-label="Achievement statistics">
            <div className="metric"><span className="metric-number">5+</span><span className="metric-label">Adobe Tools Mastered</span></div>
            <div className="metric"><span className="metric-number">3</span><span className="metric-label">Programming Languages</span></div>
            <div className="metric"><span className="metric-number">100%</span><span className="metric-label">Passion for Design</span></div>
          </div>
          <div className="professional-summary">
            <p>Versatile creative professional combining artistic vision with technical expertise. Passionate about creating compelling visual experiences across digital and traditional media.</p>
            <div className="creative-specialties" aria-label="Creative specialties">
              <span className="specialty-tag">Visual Identity</span>
              <span className="specialty-tag">Motion Graphics</span>
              <span className="specialty-tag">Web Design</span>
              <span className="specialty-tag">Photography</span>
              <span className="specialty-tag">Video Production</span>
            </div>
          </div>
          <div className="hero-cta">
            <a href="#works" className="cta-button primary"><i className="fas fa-folder-open" aria-hidden="true"></i>VIEW MY PORTFOLIO</a>
            <a href="#contact" className="cta-button secondary"><i className="fas fa-handshake" aria-hidden="true"></i>HIRE ME FOR INTERNSHIP</a>
          </div>
        </div>
      </div>
      <div className="bg-shapes" aria-hidden="true" role="presentation">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
        <div className="shape shape-4"></div>
        <div className="shape shape-5"></div>
        <div className="organic-shape organic-1"></div>
        <div className="organic-shape organic-2"></div>
      </div>
      <button className="animation-control" aria-label={isAnimationPaused ? "Play background animations" : "Pause background animations"} aria-pressed={isAnimationPaused} onClick={toggleAnimation}>
        <i className={`fas ${isAnimationPaused ? "fa-play" : "fa-pause"}`} aria-hidden="true"></i>
      </button>
    </section>
  );
}

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  featured_image: string | null;
  category_name: string | null;
  tags: string[];
  views: number;
  likes: number;
  published_at: string;
}

function FeaturedProjectsSection() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await fetch("/api/posts?limit=3&status=published");
      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts || []);
      }
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatViews = (views: number) => {
    if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}K`;
    }
    return views.toString();
  };

  const getCategoryClass = (category: string | null) => {
    const categoryMap: Record<string, string> = {
      "Design": "adobe",
      "Development": "code",
      "Photography": "adobe",
      "Videography": "adobe",
      "Music": "code",
    };
    return categoryMap[category || ""] || "adobe";
  };

  return (
    <section id="featured-projects" className="featured-projects-section" aria-labelledby="featured-projects-title">
      <div className="animated-background" aria-hidden="true" role="presentation">
        <div className="floating-particles">
          <div className="particle particle-1"></div>
          <div className="particle particle-2"></div>
          <div className="particle particle-3"></div>
          <div className="particle particle-4"></div>
          <div className="particle particle-5"></div>
          <div className="particle particle-6"></div>
          <div className="particle particle-7"></div>
          <div className="particle particle-8"></div>
        </div>
        <div className="gradient-overlay"></div>
      </div>
      <div className="container">
        <div className="section-header fade-in-element">
          <h2 id="featured-projects-title" className="section-title">Featured Projects</h2>
          <p className="section-subtitle">Showcasing my best creative work and technical expertise</p>
        </div>
        <div className="projects-grid fade-in-element">
          {loading ? (
            <div className="loading-posts">
              <i className="fas fa-spinner fa-spin"></i>
              <p>Loading posts...</p>
            </div>
          ) : posts.length > 0 ? (
            posts.map((post) => (
              <article key={post.id} className="project-card">
                <div className="project-image" style={post.featured_image ? { backgroundImage: `url(${post.featured_image})`, backgroundSize: "cover", backgroundPosition: "center" } : {}}>
                  <div className="project-overlay">
                    <div className="project-tools">
                      {post.category_name && (
                        <span className={`tool-tag ${getCategoryClass(post.category_name)}`}>{post.category_name}</span>
                      )}
                      {post.tags && post.tags.slice(0, 1).map((tag, index) => (
                        <span key={index} className="tool-tag code">{tag}</span>
                      ))}
                    </div>
                    <Link href={`/blog/${post.slug}`} className="project-link">
                      <i className="fas fa-external-link-alt" aria-hidden="true"></i>Read More
                    </Link>
                  </div>
                </div>
                <div className="project-content">
                  <h3 className="project-title">{post.title}</h3>
                  <p className="project-description">{post.excerpt || "Click to read more..."}</p>
                  <div className="project-stats">
                    <span className="stat"><i className="fas fa-eye" aria-hidden="true"></i> {formatViews(post.views)} views</span>
                    <span className="stat"><i className="fas fa-heart" aria-hidden="true"></i> {post.likes} likes</span>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <>
              {/* Fallback static content when no posts exist */}
              <article className="project-card">
                <div className="project-image">
                  <div className="project-overlay">
                    <div className="project-tools">
                      <span className="tool-tag adobe">Illustrator</span>
                      <span className="tool-tag adobe">Photoshop</span>
                    </div>
                    <Link href="/portfolio" className="project-link"><i className="fas fa-external-link-alt" aria-hidden="true"></i>View Project</Link>
                  </div>
                </div>
                <div className="project-content">
                  <h3 className="project-title">Brand Identity Design</h3>
                  <p className="project-description">Complete visual identity system for a modern tech startup, including logo design, color palette, and brand guidelines.</p>
                  <div className="project-stats">
                    <span className="stat"><i className="fas fa-eye" aria-hidden="true"></i> 2.5K views</span>
                    <span className="stat"><i className="fas fa-heart" aria-hidden="true"></i> 180 likes</span>
                  </div>
                </div>
              </article>
              <article className="project-card">
                <div className="project-image">
                  <div className="project-overlay">
                    <div className="project-tools">
                      <span className="tool-tag adobe">After Effects</span>
                      <span className="tool-tag adobe">Premiere Pro</span>
                    </div>
                    <Link href="/portfolio/video-projects" className="project-link"><i className="fas fa-play" aria-hidden="true"></i>Watch Demo</Link>
                  </div>
                </div>
                <div className="project-content">
                  <h3 className="project-title">Motion Graphics Animation</h3>
                  <p className="project-description">Dynamic animated explainer video combining 2D graphics, typography, and smooth transitions for product showcase.</p>
                  <div className="project-stats">
                    <span className="stat"><i className="fas fa-eye" aria-hidden="true"></i> 4.1K views</span>
                    <span className="stat"><i className="fas fa-heart" aria-hidden="true"></i> 320 likes</span>
                  </div>
                </div>
              </article>
              <article className="project-card">
                <div className="project-image">
                  <div className="project-overlay">
                    <div className="project-tools">
                      <span className="tool-tag code">HTML/CSS</span>
                      <span className="tool-tag code">JavaScript</span>
                    </div>
                    <Link href="/portfolio" className="project-link"><i className="fas fa-code" aria-hidden="true"></i>View Code</Link>
                  </div>
                </div>
                <div className="project-content">
                  <h3 className="project-title">Interactive Web Portfolio</h3>
                  <p className="project-description">Responsive portfolio website with modern animations, optimized performance, and seamless user experience.</p>
                  <div className="project-stats">
                    <span className="stat"><i className="fas fa-eye" aria-hidden="true"></i> 1.8K views</span>
                    <span className="stat"><i className="fas fa-heart" aria-hidden="true"></i> 95 likes</span>
                  </div>
                </div>
              </article>
            </>
          )}
        </div>
        <div className="section-cta fade-in-element">
          <Link href="/portfolio" className="cta-button primary"><i className="fas fa-folder-open" aria-hidden="true"></i>VIEW ALL PROJECTS</Link>
        </div>
      </div>
    </section>
  );
}

function WorksSection() {
  return (
    <section id="works" className="works-section" aria-labelledby="works-title">
      <div className="works-background" aria-hidden="true" role="presentation">
        <div className="flowing-ribbons">
          <div className="ribbon ribbon-1"></div>
          <div className="ribbon ribbon-2"></div>
          <div className="ribbon ribbon-3"></div>
          <div className="ribbon ribbon-4"></div>
        </div>
        <div className="creative-elements">
          <div className="floating-shape shape-1"><i className="fas fa-palette"></i></div>
          <div className="floating-shape shape-2"><i className="fas fa-camera"></i></div>
          <div className="floating-shape shape-3"><i className="fas fa-music"></i></div>
          <div className="floating-shape shape-4"><i className="fas fa-code"></i></div>
          <div className="floating-shape shape-5"><i className="fas fa-video"></i></div>
        </div>
        <div className="works-overlay"></div>
      </div>
      <div className="container">
        <div className="works-header fade-in-element">
          <h2 id="works-title" className="works-title">My Creative Universe</h2>
          <p className="works-subtitle">Explore my complete portfolio of design, development, and multimedia projects</p>
          <p className="works-description">From graphic design and web development to music composition and videography, discover the full spectrum of my creative work and technical expertise.</p>
        </div>
        <div className="works-stats fade-in-element" aria-label="Portfolio statistics">
          <div className="stat-item"><div className="stat-number">50+</div><div className="stat-label">Projects Completed</div></div>
          <div className="stat-item"><div className="stat-number">5</div><div className="stat-label">Skill Categories</div></div>
          <div className="stat-item"><div className="stat-number">3+</div><div className="stat-label">Years Experience</div></div>
        </div>
        <div className="works-cta fade-in-element">
          <Link href="/portfolio" className="works-button primary">
            <span className="button-text"><i className="fas fa-rocket" aria-hidden="true"></i>Explore My Portfolio</span>
            <span className="button-bg" aria-hidden="true"></span>
          </Link>
          <p className="cta-note">View detailed project breakdowns, case studies, and interactive demos</p>
        </div>
        <div className="skill-preview fade-in-element" aria-label="Skill categories preview">
          <div className="skill-category"><div className="skill-icon adobe"><i className="fab fa-adobe" aria-hidden="true"></i></div><h4>Design</h4><p>Adobe Creative Suite</p></div>
          <div className="skill-category"><div className="skill-icon code"><i className="fas fa-code" aria-hidden="true"></i></div><h4>Development</h4><p>Web Technologies</p></div>
          <div className="skill-category"><div className="skill-icon music"><i className="fas fa-music" aria-hidden="true"></i></div><h4>Music</h4><p>Composition &amp; Guitar</p></div>
          <div className="skill-category"><div className="skill-icon media"><i className="fas fa-video" aria-hidden="true"></i></div><h4>Media</h4><p>Photo &amp; Video</p></div>
        </div>
      </div>
    </section>
  );
}

function AboutSection() {
  return (
    <section id="about" className="about-section" aria-labelledby="about-title">
      <div className="container">
        <h2 id="about-title">About Me</h2>
        <div className="about-content">
          <p className="about-intro">I&apos;m a passionate creative professional and student with a diverse skill set spanning graphic design, web development, photography, videography, and music composition.</p>
          <p>My journey in the creative field began with a fascination for visual storytelling, which has evolved into expertise across multiple Adobe Creative Suite applications and programming languages. I believe in the power of combining artistic vision with technical precision to create meaningful digital experiences.</p>
          <p>When I&apos;m not designing or coding, you can find me exploring new photography techniques, composing music, or working on personal creative projects that push my boundaries.</p>
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  return (
    <section id="contact" className="contact-section" aria-labelledby="contact-title">
      <div className="container">
        <h2 id="contact-title">Get In Touch</h2>
        <div className="contact-content">
          <p className="contact-intro">Interested in collaborating or have a project in mind? I&apos;d love to hear from you!</p>
          <div className="contact-methods">
            <div className="contact-method"><i className="fas fa-envelope" aria-hidden="true"></i><h3>Email</h3><p>Reach out for project inquiries or collaborations</p></div>
            <div className="contact-method"><i className="fab fa-discord" aria-hidden="true"></i><h3>Discord</h3><p>Connect with me for quick chats and discussions</p></div>
            <div className="contact-method"><i className="fab fa-linkedin" aria-hidden="true"></i><h3>LinkedIn</h3><p>View my professional profile and connect</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}
