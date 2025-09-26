import { createSelector } from '@reduxjs/toolkit';

const selectUserOrdersState = (state) => state.userOrders || {};

export const selectUserOrders = createSelector(
  [selectUserOrdersState],
  (userOrders) => ({
    items: userOrders.items || [],
    pagination: {
      currentPage: userOrders.pagination?.currentPage || 1,
      totalPages: userOrders.pagination?.totalPages || 1,
      totalItems: userOrders.pagination?.totalItems || 0,
      itemsPerPage: userOrders.pagination?.itemsPerPage || 10
    },
    filters: userOrders.filters || {},
    status: userOrders.status || 'idle',
    error: userOrders.error || null
  })
); 