import React from 'react';

/**
 * AppShell: 100dvh 3-region responsive layout (sidebar | main | drawer)
 */
const AppShell = ({
  sidebar,
  header,
  mobileNav,
  children,
  drawer
}) => {
  return (
    <div className="h-full h-[100dvh] max-h-[100dvh] w-full overflow-hidden flex bg-[var(--bg)] text-[var(--text)]">
      {/* Region 1: Left Navigation Sidebar */}
      {sidebar}

      {/* Region 2: Central Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col min-h-0 h-full overflow-hidden relative">
        {/* Sticky Header (56px) */}
        {header}

        {/* Optional Mobile Navigation Bar */}
        {mobileNav}

        {/* Main Content Area: fluid flex container */}
        <main className="flex-1 min-h-0 flex overflow-hidden relative">
          {/* Scrollable Center Pane */}
          <div className="flex-1 min-w-0 flex flex-col min-h-0 overflow-hidden relative">
            {children}
          </div>

          {/* Region 3: Right Reference & Knowledge Drawer */}
          {drawer}
        </main>
      </div>
    </div>
  );
};

export default AppShell;
