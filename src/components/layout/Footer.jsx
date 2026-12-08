import { Link } from "react-router-dom";

const currentYear = new Date().getFullYear();

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div className="footer-brand">
            <p className="footer-brand-title">UEPDATES</p>
            <p className="footer-brand-copy">
              The official publication and media affairs office of the
              University of Eastern Philippines, Main Campus.
            </p>
          </div>

          <div className="footer-resources">
            <h2>Resources</h2>
            <ul className="footer-link-list">
              <li>
                <Link to="/welcome">Welcome</Link>
              </li>
              <li>
                <a
                  href="https://uep.edu.ph/"
                  target="_blank"
                  rel="noreferrer"
                >
                  University website
                </a>
              </li>
              <li>
                <a
                  href="https://web.facebook.com/upmao.uepdates"
                  target="_blank"
                  rel="noreferrer"
                >
                  Facebook
                </a>
              </li>
              <li>
                <a href="mailto:upmao.2024@gmail.com">upmao.2024@gmail.com</a>
              </li>
              <li className="footer-messenger">
                <span className="footer-contact-label">Messenger</span>
                <span>UEP - University Publication and Media Affairs Office</span>
              </li>
            </ul>
          </div>

          <div className="footer-headquarters">
            <h2>Headquarters</h2>
            <address>
              University Publication &amp; Media Affairs Office
              <br />
              1st Floor, Graduate Studies
              <br />
              University Town, Northern Samar, 6400
              <br />
              Catarman, Philippines
            </address>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {currentYear} University of Eastern Philippines. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
