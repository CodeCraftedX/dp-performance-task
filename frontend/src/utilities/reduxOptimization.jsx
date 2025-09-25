import { createSelector } from '@reduxjs/toolkit';

/**
 * Memoized selectors to prevent unnecessary re-renders
 */

export const selectUser = (state) => state.userLogin.user;
export const selectIsAuthenticated = (state) => state.userLogin.isAuthenticated;
export const selectUserStatus = (state) => state.userLogin.status;

export const selectUserInfo = createSelector(
  [selectUser],
  (user) => user ? {
    id: user.user_id,
    name: `${user.first_name} ${user.last_name}`,
    email: user.img?.user_email,
    roles: {
      isMetaAdmin: user.is_meta_admin,
      isBxdpAdmin: user.is_bxdp_admin,
      isOrgAdmin: user.is_org_admin,
      isOrgManager: user.is_org_manager,
      isOrgUser: user.is_org_user,
      isUser: user.is_user
    }
  } : null
);

export const selectAllOrgs = (state) => state.getAllOrgs.orgs;
export const selectApprovedOrgs = (state) => state.getAllApprovedOrgs.orgs;

export const selectActiveOrgs = createSelector(
  [selectAllOrgs],
  (orgs) => orgs?.filter(org => org.is_active && org.is_approved) || []
);

export const selectAllEvents = (state) => state.getAllEvents.events;
export const selectActiveEvents = (state) => state.getAllActiveEvents.events;

export const selectFeaturedEvents = createSelector(
  [selectActiveEvents],
  (events) => events?.filter(event => event.is_featured) || []
);

export const selectAllPrograms = (state) => state.getAllPrograms.programs;
export const selectActivePrograms = (state) => state.getAllActivePrograms.programs;

export const selectFeaturedPrograms = createSelector(
  [selectActivePrograms],
  (programs) => programs?.filter(program => program.is_featured) || []
);

/**
 * Performance optimization utilities
 */

// Debounce function for search inputs
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

export const throttle = (func, limit) => {
  let inThrottle;
  return function() {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

export const memoize = (fn) => {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
};

export const createCleanupSelector = (selector, maxAge = 5 * 60 * 1000) => {
  return createSelector(
    [selector],
    (data) => {
      if (!data || !data.timestamp) return data;
      
      const now = Date.now();
      const isStale = now - data.timestamp > maxAge;
      
      return isStale ? null : data;
    }
  );
};

export const batchActions = (dispatch, actions) => {
  if (typeof window !== 'undefined' && window.ReactDOM?.unstable_batchedUpdates) {
    window.ReactDOM.unstable_batchedUpdates(() => {
      actions.forEach(action => dispatch(action));
    });
  } else {
    actions.forEach(action => dispatch(action));
  }
}; 
