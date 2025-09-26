import { NavLink } from 'react-router-dom';
import clsx from 'clsx';
import sidebarLinks from './sidebarLinks'; // importation des  route-link
import { Menu, ChevronLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export const AdminSidebar = ({ sidebarCollapsed, onToggleSidebar }) => {
  return (
    <motion.nav
      initial={{ x: -100 }}
      animate={{ x: 0 }}
      className={clsx(
        'fixed left-0 h-screen transition-all duration-300 ease-in-out shadow-lg bg-gradient-to-b from-[#8B4513] to-[#D2691E]',
        // 'top-[126px]', 
        'z-10',
        sidebarCollapsed ? 'w-20' : 'w-64'
      )}
    >
      <div className="flex items-center justify-between h-16 px-4 border-b border-white/10">
        {!sidebarCollapsed && (
          <motion.h2 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xl font-bold text-white"
          >
            leCastor Admin
          </motion.h2>
        )}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onToggleSidebar}
          className="p-2 rounded-lg hover:bg-white/10 text-white transition-colors"
        >
          {sidebarCollapsed ? (
            <Menu className="w-6 h-6" />
          ) : (
            <ChevronLeft className="w-6 h-6" />
          )}
        </motion.button>
      </div>

      <div className="py-4 h-[calc(100vh-200px)] overflow-y-auto">
        <ul className="space-y-1 px-3">
          {sidebarLinks.map((sidebarLinkItem) => (
            <motion.li 
              key={sidebarLinkItem.key}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <NavLink
                to={sidebarLinkItem.link}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center px-3 py-2 rounded-lg transition-all duration-200',
                    'hover:bg-white/10',
                    isActive 
                      ? 'bg-white/20 text-white font-medium shadow-md' 
                      : 'text-white/80 hover:text-white'
                  )
                }
              >
                <motion.div 
                  className="flex items-center"
                  initial={{ x: -10 }}
                  animate={{ x: 0 }}
                >
                  <sidebarLinkItem.icon className={clsx(
                    "w-5 h-5",
                    sidebarCollapsed ? "mr-0" : "mr-3"
                  )} />
                  {!sidebarCollapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="truncate"
                    >
                      {sidebarLinkItem.title}
                    </motion.span>
                  )}
                </motion.div>
              </NavLink>
            </motion.li>
          ))}
        </ul>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-4">
        <div className={clsx(
          "text-white/60 text-xs text-center",
          sidebarCollapsed ? "hidden" : "block"
        )}>
          © {new Date().getFullYear()} leCastor Admin
        </div>
      </div>
    </motion.nav>
  );
};
