// Service Worker Registration and Update Handling
export const registerServiceWorker = () => {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        console.log('SW: Registration successful:', registration.scope);

        // Listen for updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          console.log('SW: New service worker found');

          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                console.log('SW: New content available, will update on next visit');
                
                // Show update notification to user
                showUpdateNotification(newWorker);
              }
            });
          }
        });

        // Check for updates every 5 minutes
        setInterval(() => {
          registration.update();
        }, 5 * 60 * 1000);

        // Force update check when app becomes visible
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden) {
            registration.update();
          }
        });

      } catch (error) {
        console.error('SW: Registration failed:', error);
      }
    });
  }
};

// Show update notification to user
const showUpdateNotification = (newWorker: ServiceWorker) => {
  // Create update notification
  const updateDiv = document.createElement('div');
  updateDiv.style.cssText = `
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: #1f2937;
    color: white;
    padding: 16px 24px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    z-index: 10000;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 14px;
    border: 1px solid #374151;
    max-width: 90vw;
    text-align: center;
  `;

  updateDiv.innerHTML = `
    <div style="margin-bottom: 12px; font-weight: 600;">
      🚀 New version available!
    </div>
    <div style="margin-bottom: 16px; opacity: 0.9;">
      Update Pierce The Heavens to get the latest features
    </div>
    <div style="display: flex; gap: 12px; justify-content: center;">
      <button id="update-now" style="
        background: #3b82f6;
        color: white;
        border: none;
        padding: 8px 16px;
        border-radius: 4px;
        cursor: pointer;
        font-weight: 500;
      ">
        Update Now
      </button>
      <button id="update-later" style="
        background: transparent;
        color: #9ca3af;
        border: 1px solid #4b5563;
        padding: 8px 16px;
        border-radius: 4px;
        cursor: pointer;
      ">
        Later
      </button>
    </div>
  `;

  document.body.appendChild(updateDiv);

  // Handle update now button
  const updateNowBtn = updateDiv.querySelector('#update-now');
  updateNowBtn?.addEventListener('click', () => {
    // Tell the new service worker to skip waiting
    newWorker.postMessage({ type: 'SKIP_WAITING' });
    
    // Listen for the controlling change and reload
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      window.location.reload();
    });
  });

  // Handle update later button
  const updateLaterBtn = updateDiv.querySelector('#update-later');
  updateLaterBtn?.addEventListener('click', () => {
    document.body.removeChild(updateDiv);
  });

  // Auto-remove after 30 seconds
  setTimeout(() => {
    if (document.body.contains(updateDiv)) {
      document.body.removeChild(updateDiv);
    }
  }, 30000);
};

// Force update function (can be called manually)
export const forceUpdate = async () => {
  if ('serviceWorker' in navigator) {
    const registration = await navigator.serviceWorker.getRegistration();
    if (registration) {
      await registration.update();
      console.log('SW: Manual update check completed');
    }
  }
};

// Clear all caches (for troubleshooting)
export const clearAllCaches = async () => {
  if ('caches' in window) {
    const cacheNames = await caches.keys();
    await Promise.all(
      cacheNames.map(cacheName => caches.delete(cacheName))
    );
    console.log('SW: All caches cleared');
  }
};
