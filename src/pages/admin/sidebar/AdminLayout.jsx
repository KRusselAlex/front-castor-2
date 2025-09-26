import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import clsx from 'clsx';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  selectSidebarCollapsed,
  setSidebarCollapsed,
} from '../../../store/config';    //la   gestion du  state   pour le  hambuger menu

const AdminLayout = () => {
  const dispatch = useDispatch();
  const sidebarCollapsed = useSelector(selectSidebarCollapsed);

  const onToggleSidebar = () => {
    dispatch(setSidebarCollapsed(!sidebarCollapsed));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={onToggleSidebar}
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={clsx(
          'transition-all duration-300 ease-in-out',
          sidebarCollapsed ? 'ml-20' : 'ml-64'
        )}
      >
        <AdminHeader
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={onToggleSidebar}
        />
        <motion.main 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="p-6"
        >
          <div className="container mx-auto">
            <Outlet />
          </div>
        </motion.main>
      </motion.div>
    </div>
  );
};

export default AdminLayout;
