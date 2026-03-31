const fs = require('fs');
const path = require('path');

const cssAdditions = `
    .menu-btn {
      display: none;
      background: transparent;
      border: none;
      color: var(--primary-dark);
      cursor: pointer;
      padding: 4px;
    }

    @media (max-width: 1000px) {
      .hero-grid,
      .cards,
      .two-col,
      .timeline,
      .modalities,
      .testimonials,
      .blog-grid,
      .contact-grid {
        grid-template-columns: 1fr;
      }
      .hero-photo { min-height: 400px; }
      .nav { flex-wrap: wrap; }
      .menu-btn { display: block; }
      .nav-links {
        display: none;
        flex-basis: 100%;
        flex-direction: column;
        align-items: flex-start;
        padding-top: 10px;
        gap: 12px;
      }
      .nav-links.show { display: flex; }
    }

    @media (max-width: 640px) {
      .hero { padding-top: 42px; }
      .hero-photo { min-height: 280px; }
      .nav-links { gap: 12px; }
      .btn { width: 100%; }
      .hero-actions, .blog-actions { flex-direction: column; }
      .card, .info-box, .timeline-item, .contact-card, .blog-card, .testimonial, .map-box { padding: 18px; }
    }
`;

function processFile(file) {
  let content = fs.readFileSync(file, 'utf8');

  // Replace media queries safely
  if (content.includes('@media (max-width: 1000px)')) {
    content = content.replace(/@media \(max-width: 1000px\) \{[\s\S]*?<\/style>/, cssAdditions + '\n  </style>');
  }

  // Insert hamburger menu button
  if (!content.includes('id="menuBtn"')) {
    // Only target the primary brand element in the header
    content = content.replace(
      /(<header>[\s\S]*?<a class="brand"[^>]*>[^<]+<\/a>)/,
      '$1\n      <button class="menu-btn" id="menuBtn" aria-label="Menu">\n        <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>\n      </button>'
    );
  }

  // Handle Javascript for hamburger menu
  const toggleScript = `
<script>
  (function(){
    const menuBtn = document.getElementById('menuBtn');
    if (menuBtn) {
      menuBtn.addEventListener('click', () => {
        const navLinksContainer = document.querySelector('.nav-links');
        if(navLinksContainer) navLinksContainer.classList.toggle('show');
      });
      const navLinksContainer = document.querySelector('.nav-links');
      if(navLinksContainer) {
        navLinksContainer.addEventListener('click', (e) => {
          if(e.target.tagName === 'A') navLinksContainer.classList.remove('show');
        });
      }
    }
  })();
</script>
`;

  if (!content.includes("getElementById('menuBtn')")) {
    content = content.replace(/<\/body>/, toggleScript + '</body>');
  }

  // Fix main photo 300% width bug
  content = content.replace(/width:\s*300%;/g, 'width: 100%;');

  // Fix Profile picture hardcoded width directly
  content = content.replace(
    /<div style="width:280px; height:360px; border-radius:28px; overflow:hidden; box-shadow:var\(--shadow\); border:1px solid var\(--border\);">/g,
    '<div style="width:100%; max-width:280px; aspect-ratio: 28/36; border-radius:28px; overflow:hidden; box-shadow:var(--shadow); border:1px solid var(--border);">'
  );

  fs.writeFileSync(file, content);
}

const dir = 'c:/Users/carol/Documents/A SITES';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));
files.forEach(f => {
  const file = path.join(dir, f);
  console.log('Processing', file);
  processFile(file);
});
console.log('Done.');
