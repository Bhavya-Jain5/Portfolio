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

// Card flip functionality
document.addEventListener('DOMContentLoaded', function() {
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
  
  cards.forEach(card => {
    card.addEventListener('click', function(event) {
      // Check if the click target is an interactive element
      const interactiveElements = ['A', 'BUTTON', 'VIDEO', 'IFRAME'];
      const target = event.target;
      
      // Check if the clicked element or any parent is interactive
      let isInteractive = false;
      let currentElement = target;
      
      while (currentElement && currentElement !== card) {
        if (interactiveElements.includes(currentElement.tagName)) {
          isInteractive = true;
          break;
        }
        currentElement = currentElement.parentElement;
      }
      
      // If it's an interactive element, don't flip
      if (isInteractive) {
        return;
      }
      
      // Toggle flipped state
      card.classList.toggle('flipped');
    });
  });
});