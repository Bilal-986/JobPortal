import React, { useEffect, useState } from 'react';
import { Command, Search, TrendingUp, Home, HelpCircle, X } from 'lucide-react';

interface KeyboardShortcutsProps {
  onClose: () => void;
  isOpen: boolean;
}

const shortcuts = [
  { key: '⌘ + K', description: 'Quick search', action: 'Open search suggestions' },
  { key: '⌘ + /', description: 'Show shortcuts', action: 'Open this help dialog' },
  { key: '⌘ + 1', description: 'Go to Dashboard', action: 'Navigate to dashboard' },
  { key: '⌘ + 2', description: 'Go to Jobs', action: 'Navigate to job listings' },
  { key: '⌘ + 3', description: 'Go to Trends', action: 'Navigate to trends' },
  { key: '⌘ + E', description: 'Export jobs', action: 'Export current job results' },
  { key: '⌘ + A', description: 'Job alerts', action: 'Open job alerts dialog' },
  { key: '⌘ + F', description: 'Filter jobs', action: 'Toggle advanced filters' },
  { key: 'Escape', description: 'Close dialogs', action: 'Close any open modal' },
  { key: 'Enter', description: 'Search', action: 'Execute search in search bar' },
];

export default function KeyboardShortcuts({ onClose, isOpen }: KeyboardShortcutsProps) {
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    setIsMac(navigator.platform.toUpperCase().indexOf('MAC') >= 0);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Close on Escape
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }

      // Show shortcuts on Cmd/Ctrl + /
      if ((e.metaKey || e.ctrlKey) && e.key === '/') {
        e.preventDefault();
        onClose();
      }

      // Quick search on Cmd/Ctrl + K
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
        }
      }

      // Navigation shortcuts
      if ((e.metaKey || e.ctrlKey) && e.key >= '1' && e.key <= '3') {
        e.preventDefault();
        const routes = ['/', '/jobs', '/trends'];
        const routeIndex = parseInt(e.key) - 1;
        if (routes[routeIndex]) {
          window.location.href = routes[routeIndex];
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <HelpCircle className="h-5 w-5 text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Keyboard Shortcuts</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <p className="text-gray-600 mb-6">
            Use these keyboard shortcuts to navigate and interact with the application faster.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {shortcuts.map((shortcut, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
              >
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-1">
                    {shortcut.key.split(' + ').map((key, keyIndex) => (
                      <React.Fragment key={keyIndex}>
                        {keyIndex > 0 && <span className="text-gray-400">+</span>}
                        <kbd className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-sm font-mono">
                          {key === '⌘' ? (isMac ? '⌘' : 'Ctrl') : key}
                        </kbd>
                      </React.Fragment>
                    ))}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{shortcut.description}</div>
                    <div className="text-sm text-gray-500">{shortcut.action}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">Tips</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Press <kbd className="px-1 py-0.5 bg-blue-100 rounded text-xs">⌘ + K</kbd> to quickly search for jobs</li>
              <li>• Use <kbd className="px-1 py-0.5 bg-blue-100 rounded text-xs">⌘ + /</kbd> anytime to see this help</li>
              <li>• Navigate between pages using <kbd className="px-1 py-0.5 bg-blue-100 rounded text-xs">⌘ + 1-3</kbd></li>
              <li>• Press <kbd className="px-1 py-0.5 bg-blue-100 rounded text-xs">Escape</kbd> to close any dialog</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
} 