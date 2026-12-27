// Portfolio data and functionality
let projects = [];

function copyEmail(event) {
  // Prevent the default mailto link behavior
  event.preventDefault();
  
  const email = 'jainbhavya051202@gmail.com';
  
  // Use the modern Navigator Clipboard API
  navigator.clipboard.writeText(email).then(() => {
    // Success feedback - create a temporary notification
    showNotification('Email copied to clipboard!', 'success');
    
    // Optionally, you can still try to open the mail client
    setTimeout(() => {
    window.location.href = 'mailto:' + email;
    }, 1000);
  }, (err) => {
    // Error feedback
    showNotification('Could not copy email. Please manually copy: ' + email, 'error');
  });
}

function showNotification(message, type) {
  // Create notification element
  const notification = document.createElement('div');
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'success' ? '#4CAF50' : '#f44336'};
    color: white;
    padding: 12px 20px;
    border-radius: 4px;
    z-index: 1000;
    font-family: 'Montserrat', Arial, sans-serif;
    font-weight: 600;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    transform: translateX(100%);
    transition: transform 0.3s ease;
  `;
  
  document.body.appendChild(notification);
  
  // Animate in
  setTimeout(() => {
    notification.style.transform = 'translateX(0)';
  }, 100);
  
  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.transform = 'translateX(100%)';
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 3000);
}

// Load projects from JSON
async function loadProjects() {
  try {
    const response = await fetch('projects.json');
    if (!response.ok) {
      throw new Error('Failed to load projects.json');
    }
    projects = await response.json();
    renderProjects();
  } catch (error) {
    console.error('Error loading projects:', error);
    showNotification('Error loading projects. Please ensure projects.json exists.', 'error');
  }
}


// Render projects dynamically
function renderProjects() {
  const projectGrid = document.querySelector('.project-grid');
  if (!projectGrid) return;

  projectGrid.innerHTML = '';

  projects.forEach(project => {
    const projectCard = createProjectCard(project);
    projectGrid.appendChild(projectCard);
  });

  // Initialize card functionality after rendering
  initializeCardFunctionality();
}

// Create a project card element
function createProjectCard(project) {
  const card = document.createElement('div');
  card.className = 'card';

  const tagsHtml = project.tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('');
  
  const bulletPointsHtml = project.bulletPoints.map(point => `<li>${escapeHtml(point)}</li>`).join('');
  
  const linksHtml = project.links.map(link => 
    `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.title)}</a>`
  ).join('');

  let mediaHtml = '';
  if (project.mediaSource) {
    if (project.mediaType === 'video') {
      mediaHtml = `
        <video controls preload="metadata" aria-label="${escapeHtml(project.title)} demonstration">
          <source src="${escapeHtml(project.mediaSource)}" type="video/mp4">
          <p>Your browser doesn't support HTML5 video. <a href="${escapeHtml(project.mediaSource)}">Download the video</a> instead.</p>
        </video>
      `;
    } else if (project.mediaType === 'image') {
      mediaHtml = `<img class="card-image" src="${escapeHtml(project.mediaSource)}" alt="${escapeHtml(project.title)}" loading="lazy">`;
    } else if (project.mediaType === 'iframe') {
      mediaHtml = `<iframe class="yt-embed" src="${escapeHtml(project.mediaSource)}" frameborder="0" allowfullscreen></iframe>`;
    }
  }

  card.innerHTML = `
    <div class="card-inner">
      <div class="card-front">
        <h3>${escapeHtml(project.title)}</h3>
        <div class="tags">${tagsHtml}</div>
        <ul>
          ${bulletPointsHtml}
        </ul>
        <p>${escapeHtml(project.description)}</p>
        ${linksHtml ? `<div class="project-links">${linksHtml}</div>` : ''}
        ${mediaHtml}
        <button class="view-details-btn" onclick="toggleCard(this)">Technical Details</button>
      </div>
      <div class="card-back">
        <button class="back-btn" onclick="toggleCard(this)">←</button>
        <h3>Technical Details</h3>
        ${renderTechnicalDetails(project.technicalDetails)}
      </div>
    </div>
  `;

  return card;
}

// Render technical details with proper structure
function renderTechnicalDetails(technicalDetails) {
  if (typeof technicalDetails === 'object' && technicalDetails !== null) {
    // New object format with challenge, solution, outcome
    let html = '';
    
    if (technicalDetails.challenge) {
      html += `
        <div class="technical-section">
          <h4 class="technical-heading">Challenge:</h4>
          <p class="technical-text">${escapeHtml(technicalDetails.challenge)}</p>
        </div>
      `;
    }
    
    if (technicalDetails.solution) {
      html += `
        <div class="technical-section">
          <h4 class="technical-heading">Solution:</h4>
          <p class="technical-text">${escapeHtml(technicalDetails.solution)}</p>
        </div>
      `;
    }
    
    if (technicalDetails.outcome) {
      html += `
        <div class="technical-section">
          <h4 class="technical-heading">Outcome:</h4>
          <p class="technical-text">${escapeHtml(technicalDetails.outcome)}</p>
        </div>
      `;
    }
    
    return html;
  } else {
    // Legacy string format or "Coming Soon"
    return `<p class="technical-text">${escapeHtml(technicalDetails || 'Coming Soon')}</p>`;
  }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Toggle card flip functionality
function toggleCard(button) {
  const card = button.closest('.card');
  card.classList.toggle('flipped');
  
  // Update the main button text (not the back button)
  const mainButton = card.querySelector('.view-details-btn');
  if (mainButton) {
    if (card.classList.contains('flipped')) {
      mainButton.textContent = 'Back to Overview';
    } else {
      mainButton.textContent = 'Technical Details';
    }
  }
}

// Initialize card functionality (height adjustment only)
function initializeCardFunctionality() {
  const cards = document.querySelectorAll('.card');
  
  // First, let the page load and then lock the row heights
  setTimeout(() => {
    // Group cards by their row position
    const rows = [];
    let currentRow = [];
    let currentTop = null;
    
    cards.forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      
      if (currentTop === null || Math.abs(rect.top - currentTop) < 10) {
        // Same row
        currentRow.push(card);
        currentTop = rect.top;
      } else {
        // New row
        if (currentRow.length > 0) {
          rows.push(currentRow);
        }
        currentRow = [card];
        currentTop = rect.top;
      }
    });
    
    // Add the last row
    if (currentRow.length > 0) {
      rows.push(currentRow);
    }
    
    // Lock height for each row based on the tallest card in that row
    rows.forEach(row => {
      let maxHeight = 0;
      
      // Find the tallest card in this row
      row.forEach(card => {
        const height = card.offsetHeight;
        if (height > maxHeight) {
          maxHeight = height;
        }
      });
      
      // Set all cards in this row to the same height
      row.forEach(card => {
        card.style.height = maxHeight + 'px';
      });
    });
  }, 100); // Small delay to ensure all content is loaded
}

// Initialize the portfolio when the page loads
document.addEventListener('DOMContentLoaded', function() {
  loadProjects();
});