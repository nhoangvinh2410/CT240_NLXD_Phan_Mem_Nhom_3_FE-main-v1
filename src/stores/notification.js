import { defineStore } from 'pinia'
import { notificationApi } from '@/api/notificationApi'

export const useNotificationStore = defineStore('notification', {
    state: () => ({
        notifications: [],
        page: 0,
        size: 10,
        totalPages: 0,
        totalElements: 0,
    }),
    getters: {
        unreadCount: (state) => state.notifications.filter(n => !n.read).length
    },
    actions: {
        async fetchAll(userId) {
            try {
                const res = await notificationApi.getAll(userId);
                this.notifications = res.data;
            } catch (error) {
                console.error("Lỗi fetch thông báo:", error);
            }
        },
        async fetchPage(userId, page = 0, size = 10, unreadOnly = false) {
            try {
                const res = await notificationApi.getPage(userId, page, size, unreadOnly)
                this.notifications = res.data.content || []
                this.page = res.data.number ?? page
                this.size = res.data.size ?? size
                this.totalPages = res.data.totalPages ?? 0
                this.totalElements = res.data.totalElements ?? 0
                return res.data
            } catch (error) {
                console.error('Lỗi fetch thông báo phân trang:', error)
                throw error
            }
        },
        async markAsRead(id, userId) {
            await notificationApi.markAsRead(id, userId);
            const n = this.notifications.find(n => n.id === id);
            if (n) n.read = true;
        },
        async markAllAsRead(userId) {
            await notificationApi.markAllAsRead(userId);
            this.notifications.forEach(n => n.read = true);
        }
    }
})
