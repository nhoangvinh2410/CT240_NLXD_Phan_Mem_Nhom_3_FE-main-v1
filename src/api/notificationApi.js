import api from './index'

export const notificationApi = {

    getAll: (userId) =>
        api.get('/notifications', { params: { userId } }),

    getPage: (userId, page = 0, size = 20, unreadOnly = false) =>
        api.get('/notifications/page', { params: { userId, page, size, unreadOnly } }),

    markAsRead: (id, userId) =>
        api.patch(`/notifications/${id}/read`, null, { params: { userId } }),

    markAllAsRead: (userId) =>
        api.patch('/notifications/read-all', null, { params: { userId } }),
}
