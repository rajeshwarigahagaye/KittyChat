"use client";

export default function NotificationDropdown({ items, onClose, setNotifications }) {
  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  return (
    <>
      {/* Invisible backdrop to close on click outside */}
      <div className="fixed inset-0 z-40" onClick={onClose} />
      
      <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-zinc-900 border dark:border-zinc-800 shadow-xl rounded-xl z-50 overflow-hidden">
        <div className="p-3 border-b dark:border-zinc-800 flex justify-between items-center bg-gray-50 dark:bg-zinc-800/50">
          <h3 className="font-bold text-sm">Notifications</h3>
          <button onClick={markAllAsRead} className="text-xs text-blue-500 hover:underline">Mark all read</button>
        </div>

        <div className="max-h-[400px] overflow-y-auto">
          {items.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-sm italic">No new notifications</div>
          ) : (
            items.map((item, i) => (
              <div 
                key={i} 
                className={`p-3 border-b dark:border-zinc-800 last:border-0 hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors ${!item.read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}
              >
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{item.title}</p>
                <p className="text-xs text-gray-500 mt-1">{item.message}</p>
                <span className="text-[10px] text-gray-400 mt-2 block italic">Just now</span>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}