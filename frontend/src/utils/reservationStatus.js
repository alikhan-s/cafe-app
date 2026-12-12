// The API stores reservation status in lowercase ('pending', 'confirmed', 'cancelled').
// Compare case-insensitively so older records with other casing still render correctly.
export const normalizeStatus = (status) => String(status || 'pending').toLowerCase();

const BADGE_CLASSES = {
    confirmed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    pending: 'bg-yellow-100 text-yellow-800',
};

export const statusBadgeClass = (status) => BADGE_CLASSES[normalizeStatus(status)] || 'bg-gray-100 text-gray-800';

export const statusLabel = (status) => {
    const s = normalizeStatus(status);
    return s.charAt(0).toUpperCase() + s.slice(1);
};
