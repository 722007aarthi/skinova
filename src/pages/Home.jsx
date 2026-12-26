import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ShieldCheck,
  HeartPulse,
  ScanFace,
  Droplets,
  Sun,
  Wind,
  AlertTriangle,
  Calendar,
  ChevronDown,
  ChevronUp,
  Stethoscope,
} from "lucide-react";

function Home() {
  const [expandedConcern, setExpandedConcern] = useState(null);

  const skinConcerns = [
    {
      id: "acne",
      title: "Acne",
      image: "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=400",
      shortDesc: "A common skin condition affecting hair follicles and oil glands.",
      fullDesc: "Acne occurs when hair follicles become clogged with oil and dead skin cells. It commonly appears on the face, forehead, chest, upper back, and shoulders. While most common among teenagers, it can affect people of all ages. Factors include hormonal changes, certain medications, diet, and stress. Treatment options range from topical treatments to prescription medications.",
    },
    {
      id: "eczema",
      title: "Eczema",
      image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400",
      shortDesc: "A condition that makes skin red, itchy, and inflamed.",
      fullDesc: "Eczema (atopic dermatitis) is a chronic condition that causes dry, itchy, and inflamed skin. It often appears in patches and can be triggered by irritants, allergens, stress, or weather changes. Common in children but can occur at any age. Management includes moisturizing regularly, avoiding triggers, and using prescribed medications when needed.",
    },
    {
      id: "pigmentation",
      title: "Pigmentation",
      image: "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=400",
      shortDesc: "Uneven skin colour or dark patches on the skin.",
      fullDesc: "Skin pigmentation disorders cause changes in skin colour. Hyperpigmentation results in darker patches due to excess melanin production, often caused by sun exposure, hormonal changes, or skin injuries. Hypopigmentation results in lighter patches. Sun protection and appropriate skincare can help manage pigmentation concerns.",
    },
    {
      id: "dry-skin",
      title: "Dry Skin",
      image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400",
      shortDesc: "Skin lacking adequate moisture, often feeling tight or rough.",
      fullDesc: "Dry skin (xerosis) occurs when skin loses moisture and natural oils. It can cause itching, flaking, and a rough texture. Causes include environmental factors, hot showers, harsh soaps, and certain medical conditions. Regular moisturizing, gentle cleansing, and using a humidifier can help maintain skin hydration.",
    },
    {
      id: "fungal",
      title: "Fungal Skin Infections",
      image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400",
      shortDesc: "Infections caused by fungi affecting skin, nails, or scalp.",
      fullDesc: "Fungal skin infections are common and include conditions like ringworm, athlete's foot, and yeast infections. They often cause itching, redness, and scaling. These infections thrive in warm, moist environments. Treatment typically involves antifungal medications. Good hygiene and keeping skin dry can help prevent recurrence.",
    },
    {
      id: "allergies",
      title: "Skin Allergies",
      image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400",
      shortDesc: "Reactions caused by contact with allergens or irritants.",
      fullDesc: "Skin allergies occur when the immune system reacts to substances that are normally harmless. Common allergens include certain cosmetics, metals (like nickel), fragrances, and plants like poison ivy. Reactions can range from mild redness to severe rashes. Identifying and avoiding triggers is key to management.",
    },
  ];

  const skincareTips = [
    {
      icon: <Droplets size={24} />,
      title: "Gentle Cleansing",
      description: "Use a mild, non-abrasive cleanser suitable for your skin type. Avoid harsh scrubbing which can irritate the skin. Cleanse twice daily—morning and evening—to remove dirt, oil, and impurities without stripping natural oils.",
    },
    {
      icon: <Wind size={24} />,
      title: "Moisturizing Daily",
      description: "Apply moisturizer immediately after cleansing while skin is still slightly damp. This helps lock in hydration. Choose a moisturizer appropriate for your skin type—lighter formulations for oily skin, richer creams for dry skin.",
    },
    {
      icon: <Sun size={24} />,
      title: "Daily Sun Protection",
      description: "Apply broad-spectrum sunscreen with SPF 30 or higher every day, even on cloudy days. Reapply every two hours when outdoors. Sunscreen protects against premature ageing, pigmentation, and reduces skin cancer risk.",
    },
    {
      icon: <Droplets size={24} />,
      title: "Stay Hydrated",
      description: "Drink adequate water throughout the day to support skin hydration from within. While water alone won't cure skin concerns, proper hydration supports overall skin health and helps maintain its natural functions.",
    },
    {
      icon: <HeartPulse size={24} />,
      title: "Healthy Habits",
      description: "Get enough sleep, manage stress, and avoid smoking. These lifestyle factors significantly impact skin health. A balanced diet rich in fruits, vegetables, and omega-3 fatty acids also supports healthy skin.",
    },
  ];

  const articles = [
    {
      id: 1,
      title: "How to Build a Simple Skincare Routine",
      image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600",
      excerpt: "A consistent skincare routine doesn't need to be complicated. Learn the essential steps for maintaining healthy skin.",
      category: "Skincare",
    },
    {
      id: 2,
      title: "Understanding Different Skin Types",
      image: "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=600",
      excerpt: "Knowing your skin type is the foundation of proper skincare. Discover how to identify and care for your unique skin needs.",
      category: "Education",
    },
    {
      id: 3,
      title: "Why Sun Protection Is Important",
      image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600",
      excerpt: "Understanding UV radiation and sun protection is essential for preventing premature ageing and maintaining skin health.",
      category: "Sun Care",
    },
  ];

  return (
    <>
      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-tag">
            <HeartPulse size={16} />
            AI-POWERED SKIN HEALTH PLATFORM
          </div>

          <h1>
            Understand Your Skin.
            <span> Care for Your Health.</span>
          </h1>

          <p>
            AI-powered skin screening and easy access to nearby dermatologists.
          </p>

          <div className="hero-buttons">
            <Link to="/analysis" className="primary-btn">
              Start Skin Analysis <ArrowRight size={18} />
            </Link>

            <Link to="/register" className="secondary-btn">
              Get Started
            </Link>
          </div>

          <div className="hero-trust">
            <ShieldCheck size={20} />
            <span>Patient-focused technology. Professional medical guidance.</span>
          </div>
        </div>

        <div className="hero-right">
          <img
            src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=900"
            alt="Dermatologist"
          />

          <div className="floating-card">
            <div className="floating-icon">
              <ScanFace />
            </div>
            <div>
              <strong>AI Skin Screening</strong>
              <p>Take the first step towards understanding your skin.</p>
            </div>
          </div>
        </div>
      </section>

      {/* UNDERSTANDING YOUR SKIN */}
      <section className="edu-section edu-skin-intro">
        <div className="edu-container">
          <div className="edu-intro-content">
            <span className="section-label">SKIN HEALTH EDUCATION</span>
            <h2>Understanding Your Skin</h2>
            <p className="edu-lead">
              The skin is the body's largest organ, serving as a protective barrier against
              environmental factors, regulating temperature, and enabling sensation. Understanding
              your skin is the first step toward maintaining its health.
            </p>

            <div className="skin-types-grid">
              <div className="skin-type-card">
                <h3>Normal Skin</h3>
                <p>
                  Well-balanced skin that is neither too oily nor too dry. It has fine pores,
                  good elasticity, and an even texture. Regular care helps maintain its natural balance.
                </p>
              </div>
              <div className="skin-type-card">
                <h3>Dry Skin</h3>
                <p>
                  Lacks adequate moisture and may feel tight or rough. It can appear dull and
                  show fine lines more prominently. Regular moisturizing and gentle care are essential.
                </p>
              </div>
              <div className="skin-type-card">
                <h3>Oily Skin</h3>
                <p>
                  Produces excess sebum, leading to a shiny appearance and enlarged pores.
                  It may be prone to acne but tends to age more slowly. Proper cleansing without
                  over-drying is key.
                </p>
              </div>
              <div className="skin-type-card">
                <h3>Combination Skin</h3>
                <p>
                  Features both oily and dry areas—typically an oily T-zone (forehead, nose, chin)
                  with drier cheeks. Requires balanced care addressing different areas appropriately.
                </p>
              </div>
              <div className="skin-type-card">
                <h3>Sensitive Skin</h3>
                <p>
                  Easily irritated by products or environmental factors. May experience redness,
                  itching, or stinging. Requires gentle, fragrance-free products and careful ingredient selection.
                </p>
              </div>
            </div>

            <div className="edu-importance">
              <h3>Why Skin Health Matters</h3>
              <p>
                Healthy skin protects against infections, regulates body temperature, and reflects
                overall well-being. Changes in skin appearance can sometimes indicate underlying
                health conditions. Maintaining a consistent skincare routine, protecting from sun
                damage, and consulting dermatologists for concerns supports long-term skin health.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* DAILY SKINCARE TIPS */}
      <section className="edu-section edu-tips">
        <div className="edu-container">
          <div className="edu-section-header">
            <span className="section-label">DAILY CARE</span>
            <h2>Daily Skincare Tips</h2>
            <p>
              A consistent skincare routine supports healthy, radiant skin. These fundamental
              practices help maintain your skin's natural protective functions.
            </p>
          </div>

          <div className="tips-grid">
            {skincareTips.map((tip, index) => (
              <div className="tip-card" key={index}>
                <div className="tip-icon">{tip.icon}</div>
                <div className="tip-content">
                  <h3>{tip.title}</h3>
                  <p>{tip.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COMMON SKIN CONCERNS */}
      <section className="edu-section edu-concerns">
        <div className="edu-container">
          <div className="edu-section-header">
            <span className="section-label">SKIN CONDITIONS</span>
            <h2>Common Skin Concerns</h2>
            <p>
              Understanding common skin conditions helps you recognise when to seek
              professional care. Click on each concern to learn more.
            </p>
          </div>

          <div className="concerns-grid">
            {skinConcerns.map((concern) => (
              <div
                className={`concern-card ${expandedConcern === concern.id ? "expanded" : ""}`}
                key={concern.id}
              >
                <div className="concern-image">
                  <img src={concern.image} alt={concern.title} />
                </div>
                <div className="concern-content">
                  <h3>{concern.title}</h3>
                  <p className="concern-short">{concern.shortDesc}</p>
                  
                  {expandedConcern === concern.id && (
                    <div className="concern-full">
                      <p>{concern.fullDesc}</p>
                    </div>
                  )}

                  <button
                    className="concern-toggle"
                    onClick={() => setExpandedConcern(expandedConcern === concern.id ? null : concern.id)}
                  >
                    {expandedConcern === concern.id ? (
                      <>Show Less <ChevronUp size={16} /></>
                    ) : (
                      <>Learn More <ChevronDown size={16} /></>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHEN TO VISIT A DERMATOLOGIST */}
      <section className="edu-section edu-visit">
        <div className="edu-container">
          <div className="visit-content">
            <div className="visit-text">
              <span className="section-label">PROFESSIONAL CARE</span>
              <h2>When Should You Visit a Dermatologist?</h2>
              <p>
                While many skin concerns can be managed with proper skincare, certain
                symptoms warrant professional evaluation. Early consultation with a
                qualified dermatologist ensures appropriate diagnosis and treatment.
              </p>

              <ul className="warning-signs">
                <li>
                  <AlertTriangle size={18} />
                  <div>
                    <strong>Persistent skin irritation</strong>
                    <span>Itching, redness, or discomfort that doesn't improve with over-the-counter treatments.</span>
                  </div>
                </li>
                <li>
                  <AlertTriangle size={18} />
                  <div>
                    <strong>Unusual or changing moles</strong>
                    <span>New growths, changes in existing moles, or spots that bleed or don't heal.</span>
                  </div>
                </li>
                <li>
                  <AlertTriangle size={18} />
                  <div>
                    <strong>Severe or recurring acne</strong>
                    <span>Acne that causes scarring, affects self-esteem, or doesn't respond to standard treatments.</span>
                  </div>
                </li>
                <li>
                  <AlertTriangle size={18} />
                  <div>
                    <strong>Persistent rashes</strong>
                    <span>Skin rashes that spread, cause pain, or are accompanied by fever or other symptoms.</span>
                  </div>
                </li>
                <li>
                  <AlertTriangle size={18} />
                  <div>
                    <strong>Skin changes that do not improve</strong>
                    <span>Any unusual skin change that persists for more than a few weeks should be evaluated.</span>
                  </div>
                </li>
              </ul>

              <Link to="/doctors" className="primary-btn">
                <Stethoscope size={18} /> Find a Dermatologist
              </Link>
            </div>

            <div className="visit-image">
              <img
                src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=600"
                alt="Dermatologist consultation"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SUN PROTECTION */}
      <section className="edu-section edu-sun">
        <div className="edu-container">
          <div className="edu-section-header">
            <span className="section-label">SUN SAFETY</span>
            <h2>Skin Health and Sun Protection</h2>
            <p>
              Protecting your skin from ultraviolet (UV) radiation is one of the most
              important steps in maintaining skin health and preventing premature ageing.
            </p>
          </div>

          <div className="sun-content">
            <div className="sun-info">
              <div className="sun-card">
                <Sun size={28} />
                <h3>Understanding UV Radiation</h3>
                <p>
                  The sun emits ultraviolet radiation that penetrates the skin and causes
                  cellular damage. UVA rays contribute to premature ageing, while UVB rays
                  cause sunburn. Both types increase the risk of skin cancer over time.
                </p>
              </div>

              <div className="sun-card">
                <Calendar size={28} />
                <h3>Sun Exposure Effects</h3>
                <p>
                  Repeated sun exposure leads to cumulative damage including wrinkles,
                  pigmentation, loss of elasticity, and increased risk of skin cancer.
                  Damage can occur even on cloudy days, as UV rays penetrate clouds.
                </p>
              </div>

              <div className="sun-card">
                <ShieldCheck size={28} />
                <h3>Sunscreen Guidelines</h3>
                <p>
                  Use broad-spectrum sunscreen with SPF 30 or higher. Apply generously
                  15-30 minutes before sun exposure. Reapply every two hours, and after
                  swimming or sweating. Don't forget ears, neck, and hands.
                </p>
              </div>

              <div className="sun-card">
                <Wind size={28} />
                <h3>Protective Clothing</h3>
                <p>
                  Wear wide-brimmed hats, sunglasses with UV protection, and clothing
                  that covers skin when possible. Some fabrics offer UPF (Ultraviolet
                  Protection Factor) ratings for added protection.
                </p>
              </div>
            </div>

            <div className="sun-tips">
              <h3>Sun Protection Habits</h3>
              <ul>
                <li>Seek shade during peak hours (10 AM to 4 PM)</li>
                <li>Apply sunscreen daily, even on overcast days</li>
                <li>Wear protective clothing and accessories</li>
                <li>Avoid tanning beds and intentional sun exposure</li>
                <li>Check your skin regularly for any changes</li>
                <li>Consult a dermatologist for annual skin examinations</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SKIN HEALTH ARTICLES */}
      <section className="edu-section edu-articles">
        <div className="edu-container">
          <div className="edu-section-header">
            <span className="section-label">LEARN MORE</span>
            <h2>Skin Health Articles</h2>
            <p>
              Educational resources to help you better understand and care for your skin.
            </p>
          </div>

          <div className="articles-grid">
            {articles.map((article) => (
              <div className="article-card" key={article.id}>
                <div className="article-image">
                  <img src={article.image} alt={article.title} />
                  <span className="article-category">{article.category}</span>
                </div>
                <div className="article-content">
                  <h3>{article.title}</h3>
                  <p>{article.excerpt}</p>
                  <button className="article-link">
                    Read Article <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DISCLAIMER */}
      <div className="disclaimer">
        <ShieldCheck size={20} />
        <p>
          The information provided on this page is for general educational purposes only
          and is not intended as medical advice, diagnosis, or treatment. Always consult
          a qualified dermatologist or healthcare professional for specific skin concerns.
        </p>
      </div>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-brand">
            <div className="footer-logo">
              <HeartPulse size={24} />
              <h3>Skinova <span>AI</span></h3>
            </div>
            <p>
              AI-powered skin health screening platform connecting patients
              with qualified dermatologists.
            </p>
          </div>

          <div className="footer-links">
            <div className="footer-column">
              <h4>Platform</h4>
              <Link to="/analysis">Skin Analysis</Link>
              <Link to="/doctors">Find Doctors</Link>
              <Link to="/register">Patient Registration</Link>
              <Link to="/doctor-register">Doctor Registration</Link>
            </div>

            <div className="footer-column">
              <h4>Account</h4>
              <Link to="/login">Patient Login</Link>
              <Link to="/doctor-login">Doctor Login</Link>
              <Link to="/dashboard">Dashboard</Link>
            </div>

            <div className="footer-column">
              <h4>Legal</h4>
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
              <a href="#">Contact Us</a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 Skinova AI. All rights reserved.</p>
          <p className="footer-medical">
            This platform provides informational support only and does not replace
            professional medical advice.
          </p>
        </div>
      </footer>
    </>
  );
}

export default Home;
