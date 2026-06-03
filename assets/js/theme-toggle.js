/**
 * Theme Toggle Script
 * Handles switching between dark and light themes using localStorage and a CSS class on the body element.
 */
document.addEventListener('DOMContentLoaded', () => {
  const THEME_KEY = 'nrtest_theme';
  
  // 1. Determine Initial Theme
  let currentTheme = localStorage.getItem(THEME_KEY);
  if (!currentTheme) {
    // Check system preference
    currentTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  // 2. Apply Initial Theme
  applyTheme(currentTheme);

  // 3. Setup Toggle Listeners
  const toggleBtns = document.querySelectorAll('.theme-toggle-btn');
  
  toggleBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
      applyTheme(currentTheme);
      localStorage.setItem(THEME_KEY, currentTheme);
    });
  });

  // 4. Function to apply theme
  function applyTheme(theme) {
    if (theme === 'dark') {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
    
    // Update icons in all toggle buttons
    document.querySelectorAll('.theme-toggle-btn i, .theme-toggle-btn span.material-symbols-outlined').forEach(icon => {
      if (theme === 'dark') {
        if (icon.classList.contains('bx')) {
          icon.classList.remove('bx-moon');
          icon.classList.add('bx-sun');
        } else if (icon.classList.contains('material-symbols-outlined')) {
          icon.innerText = 'light_mode';
        }
      } else {
        if (icon.classList.contains('bx')) {
          icon.classList.remove('bx-sun');
          icon.classList.add('bx-moon');
        } else if (icon.classList.contains('material-symbols-outlined')) {
          icon.innerText = 'dark_mode';
        }
      }
    });
  }
});
