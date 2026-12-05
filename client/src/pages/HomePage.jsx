import {
  HeartPulse,
  ShieldCheck,
  Clock,
  Stethoscope,
  Activity,
  Users,
  CalendarDays,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  Menu,
  X,
  CheckCircle2,
} from "lucide-react";

import { useState } from "react";
import "./HomePage.css";

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);

  const departments = [
    { icon: HeartPulse, name: "Cardiology", desc: "Heart health and treatment" },
    { icon: Stethoscope, name: "General Medicine", desc: "Complete medical care" },
    { icon: Activity, name: "Neurology", desc: "Brain and nervous system" },
    { icon: Users, name: "Pediatrics", desc: "Healthcare for children" },
  ];

  const features = [
    { icon: Users, title: "Experienced Doctors", desc: "Qualified medical professionals" },
    { icon: Clock, title: "24/7 Emergency", desc: "Always here for you" },
    { icon: ShieldCheck, title: "Modern Equipment", desc: "Advanced medical technology" },
    { icon: HeartPulse, title: "Quality Care", desc: "Your health is our priority" },
  ];

  return (
    <div className="hc-home">

      {/* NAVBAR */}
      <header className="hc-navbar">
        <a href="/" className="hc-logo">
          <HeartPulse size={34} />
          <div>
            <h2>HealthCare<span>+</span></h2>
            <small>Hospital Management System</small>
          </div>
        </a>

        <button
          className="hc-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={menuOpen ? "hc-nav active" : "hc-nav"}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#departments" onClick={() => setMenuOpen(false)}>Departments</a>
          <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>

          <div className="hc-nav-buttons">
            <a href="/login" className="hc-login">Login</a>
            <a href="/register" className="hc-register">Register</a>
          </div>
        </nav>
      </header>

      {/* HERO */}
      <section className="hc-hero" id="home">
        <div className="hc-hero-content">
          <span className="hc-tag">WELCOME TO HEALTHCARE+</span>

          <h1>
            Your Health
            <span> Our Priority</span>
          </h1>

          <p>
            We provide quality healthcare services with modern technology
            and experienced medical professionals to keep you and your
            family healthy.
          </p>

          <div className="hc-hero-buttons">
            <a href="/register" className="hc-primary-btn">
              Book Appointment <ArrowRight size={18} />
            </a>

            <a href="#about" className="hc-secondary-btn">
              Learn More
            </a>
          </div>

          <div className="hc-trust">
            <CheckCircle2 size={18} />
            Trusted Healthcare Services
          </div>
        </div>

        <div className="hc-hero-image">
          <img
            src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=900"
            alt="Professional female doctor"
          />
          <div className="hc-image-card">
            <HeartPulse size={28} />
            <div>
              <strong>Better Care</strong>
              <small>Brighter Future</small>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="hc-features" id="about">
        {features.map((item, index) => {
          const Icon = item.icon;
          return (
            <div className="hc-feature" key={index}>
              <div className="hc-feature-icon">
                <Icon size={25} />
              </div>
              <div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            </div>
          );
        })}
      </section>

      {/* ABOUT */}
      <section className="hc-about">
        <div className="hc-about-image">
          <img
            src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=900"
            alt="Medical professionals"
          />
        </div>

        <div className="hc-about-content">
          <span className="hc-tag">ABOUT OUR HOSPITAL</span>
          <h2>We Care About Your Health</h2>
          <p>
            HealthCare+ is committed to providing excellent medical
            services through experienced healthcare professionals,
            modern facilities and patient-centered care.
          </p>

          <ul>
            <li><CheckCircle2 /> Professional medical team</li>
            <li><CheckCircle2 /> Modern healthcare facilities</li>
            <li><CheckCircle2 /> Patient-centered services</li>
          </ul>

          <a href="/register" className="hc-primary-btn">
            Get Started <ArrowRight size={18} />
          </a>
        </div>
      </section>

      {/* DEPARTMENTS */}
      <section className="hc-departments" id="departments">
        <div className="hc-section-heading">
          <span className="hc-tag">OUR DEPARTMENTS</span>
          <h2>Medical Departments</h2>
          <p>Professional care for every stage of your health journey.</p>
        </div>

        <div className="hc-department-grid">
          {departments.map((item, index) => {
            const Icon = item.icon;
            return (
              <div className="hc-department-card" key={index}>
                <div className="hc-department-icon">
                  <Icon size={32} />
                </div>
                <h3>{item.name}</h3>
                <p>{item.desc}</p>
                <a href="/login">
                  Learn More <ArrowRight size={16} />
                </a>
              </div>
            );
          })}
        </div>
      </section>

      {/* SERVICES */}
      <section className="hc-services" id="services">
        <div>
          <span className="hc-tag">OUR SERVICES</span>
          <h2>Healthcare Made Easier</h2>
          <p>
            Manage your hospital services in one secure platform.
          </p>
        </div>

        <div className="hc-service-list">
          <div><CalendarDays /> Online Appointment Booking</div>
          <div><Users /> Patient Management</div>
          <div><Stethoscope /> Doctor Consultation</div>
          <div><Activity /> Medical Records Management</div>
        </div>
      </section>

      {/* CTA */}
      <section className="hc-cta">
        <h2>Your Health Matters to Us!</h2>
        <p>Start your healthcare journey with HealthCare+ today.</p>
        <a href="/register" className="hc-cta-btn">
          Register Today <ArrowRight size={18} />
        </a>
      </section>

      {/* FOOTER */}
      <footer className="hc-footer" id="contact">
        <div className="hc-footer-grid">
          <div>
            <a href="/" className="hc-logo footer-logo">
              <HeartPulse size={32} />
              <div>
                <h2>HealthCare<span>+</span></h2>
                <small>Hospital Management System</small>
              </div>
            </a>
            <p>
              Your trusted partner for better healthcare and a healthier future.
            </p>
          </div>

          <div>
            <h3>Quick Links</h3>
            <a href="#home">Home</a>
            <a href="#about">About Us</a>
            <a href="#departments">Departments</a>
            <a href="/login">Login</a>
          </div>
          <div>
            <h3>Contact Us</h3>
            <p><MapPin /> Ambo, Oromia, Ethiopia</p>
            <p><Phone /> +251 900 000 000</p>
            <p><Mail /> info@healthcare.com</p>
          </div>
        </div>

        <div className="hc-footer-bottom">
          © 2026 HealthCare+ Hospital Management System. All Rights Reserved.
        </div>
      </footer>

    </div>
  );
}