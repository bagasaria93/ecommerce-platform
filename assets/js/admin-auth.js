const AdminAuth = {
    credentials: {
        username: 'admin',
        password: 'admin123',
        fullName: 'Budi Santoso',
        role: 'Administrator'
    },

    login(username, password, rememberMe = false) {
        if (username === this.credentials.username && password === this.credentials.password) {
            const session = {
                username: this.credentials.username,
                fullName: this.credentials.fullName,
                role: this.credentials.role,
                loginTime: new Date().toISOString()
            };
            
            if (rememberMe) {
                localStorage.setItem('adminSession', JSON.stringify(session));
            } else {
                sessionStorage.setItem('adminSession', JSON.stringify(session));
            }
            
            return true;
        }
        return false;
    },

    logout() {
        localStorage.removeItem('adminSession');
        sessionStorage.removeItem('adminSession');
        window.location.href = 'index.html';
    },

    isAuthenticated() {
        return this.getSession() !== null;
    },

    getSession() {
        const localSession = localStorage.getItem('adminSession');
        const sessionSession = sessionStorage.getItem('adminSession');
        
        if (localSession) return JSON.parse(localSession);
        if (sessionSession) return JSON.parse(sessionSession);
        
        return null;
    },

    checkAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = 'index.html';
        }
    }
};