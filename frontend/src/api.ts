const API_BASE_URL = 'http://localhost:8080/api';

export const api = {
    async getTrains() {
        const response = await fetch(`${API_BASE_URL}/trains`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return response.json();
    },

    async searchTrains(source: string, destination: string) {
        const response = await fetch(`${API_BASE_URL}/trains/search?source=${source}&destination=${destination}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return response.json();
    },

    async registerUser(user: any) {
        const response = await fetch(`${API_BASE_URL}/users/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(user)
        });
        return response.json();
    },

    async bookTicket(userId: number, trainId: number) {
        const response = await fetch(`${API_BASE_URL}/bookings/book`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, trainId })
        });
        if (!response.ok) {
            const error = await response.text();
            throw new Error(error || "Booking failed");
        }
        return response.json();
    },

    async getUserBookings(userId: number) {
        const response = await fetch(`${API_BASE_URL}/bookings/user/${userId}`);
        return response.json();
    },

    async cancelTicket(bookingId: number) {
        const response = await fetch(`${API_BASE_URL}/bookings/cancel/${bookingId}`, {
            method: 'PUT',
        });
        if (!response.ok) {
            const error = await response.text();
            throw new Error(error || "Cancellation failed");
        }
        return response.json();
    }
};
