class AuthService {
    constructor() {
        this.currentUser = null;
        this.isInitialized = false;
        this.googleProvider = null;
        this.initializeAuth();
    }

    async initializeAuth() {
        try {
            // Restaura usuário salvo localmente
            const savedUser = localStorage.getItem('doceSaborUser');
            if (savedUser) {
                this.currentUser = JSON.parse(savedUser);
            }

            // Inicializa Firebase Google Provider
            this.googleProvider = new firebase.auth.GoogleAuthProvider();

            // Observador do estado de autenticação Firebase
            firebase.auth().onAuthStateChanged((user) => {
                if (user && !this.currentUser) {
                    this.currentUser = {
                        id: user.uid,
                        name: user.displayName,
                        email: user.email,
                        photoURL: user.photoURL,
                        provider: 'google',
                        createdAt: user.metadata.creationTime,
                        emailVerified: user.emailVerified
                    };

                    localStorage.setItem('doceSaborUser', JSON.stringify(this.currentUser));
                    this.mergeCartData();
                    this.notifyAuthStateChange();
                }
            });

            this.isInitialized = true;
            this.notifyAuthStateChange();
        } catch (error) {
            console.error('Erro ao inicializar autenticação:', error);
        }
    }

    // Login com Google usando Firebase
    async loginWithGoogle() {
        try {
            const result = await firebase.auth().signInWithPopup(this.googleProvider);
            const user = result.user;

            const userData = {
                id: user.uid,
                name: user.displayName,
                email: user.email,
                photoURL: user.photoURL,
                provider: 'google',
                createdAt: user.metadata.creationTime,
                emailVerified: user.emailVerified
            };

            this.currentUser = userData;
            localStorage.setItem('doceSaborUser', JSON.stringify(userData));
            this.mergeCartData();
            this.notifyAuthStateChange();
            return userData;
        } catch (error) {
            console.error('Erro ao logar com Google:', error);
            throw error;
        }
    }

    // Registro com e-mail/senha (fake para demo)
    async registerWithEmail(userData) {
        try {
            await this.delay(1500);
            const existingUsers = JSON.parse(localStorage.getItem('doceSaborUsers') || '[]');
            if (existingUsers.find(user => user.email === userData.email)) {
                throw new Error('Este e-mail já está cadastrado');
            }

            const newUser = {
                id: this.generateUserId(),
                name: userData.name,
                email: userData.email,
                photoURL: null,
                provider: 'email',
                createdAt: new Date().toISOString(),
                emailVerified: false
            };

            existingUsers.push(newUser);
            localStorage.setItem('doceSaborUsers', JSON.stringify(existingUsers));
            this.currentUser = newUser;
            localStorage.setItem('doceSaborUser', JSON.stringify(newUser));
            this.mergeCartData();
            this.notifyAuthStateChange();
            return newUser;
        } catch (error) {
            throw error;
        }
    }

    // Login com e-mail/senha (fake)
    async loginWithEmail(email, password) {
        try {
            await this.delay(1200);
            const existingUsers = JSON.parse(localStorage.getItem('doceSaborUsers') || '[]');
            const user = existingUsers.find(user => user.email === email);

            if (!user) throw new Error('E-mail não encontrado');

            this.currentUser = user;
            localStorage.setItem('doceSaborUser', JSON.stringify(user));
            this.mergeCartData();
            this.notifyAuthStateChange();
            return user;
        } catch (error) {
            throw error;
        }
    }

    getCurrentUser() {
        return this.currentUser;
    }

    isAuthenticated() {
        return this.currentUser !== null;
    }

    logout() {
        firebase.auth().signOut().finally(() => {
            this.currentUser = null;
            localStorage.removeItem('doceSaborUser');
            this.notifyAuthStateChange();
        });
    }

    mergeCartData() {
        try {
            const localCart = JSON.parse(localStorage.getItem('doceSaborCart') || '[]');
            const userCartKey = `doceSaborCart_${this.currentUser.id}`;
            const userCart = JSON.parse(localStorage.getItem(userCartKey) || '[]');

            const mergedCart = [...userCart];
            localCart.forEach(localItem => {
                const existingItem = mergedCart.find(item => item.id === localItem.id);
                if (existingItem) {
                    existingItem.quantity += localItem.quantity;
                } else {
                    mergedCart.push(localItem);
                }
            });

            localStorage.setItem(userCartKey, JSON.stringify(mergedCart));
            localStorage.setItem('doceSaborCart', JSON.stringify(mergedCart));

            if (typeof updateCartUI === 'function') updateCartUI();
        } catch (error) {
            console.error('Erro ao mesclar carrinho:', error);
        }
    }

    saveUserCart(cart) {
        if (this.currentUser) {
            const userCartKey = `doceSaborCart_${this.currentUser.id}`;
            localStorage.setItem(userCartKey, JSON.stringify(cart));
        }
    }

    generateUserId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    notifyAuthStateChange() {
        window.dispatchEvent(new CustomEvent('authStateChanged', {
            detail: { user: this.currentUser }
        }));
    }

    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    validatePassword(password) {
        const passwordRegex = /^(?=.*[0-9])(?=.*[!@#$%^&*])[a-zA-Z0-9!@#$%^&*]{8,}$/;
        return passwordRegex.test(password);
    }

    getPasswordStrength(password) {
        let strength = 0;
        let feedback = [];

        if (password.length >= 8) strength++;
        else feedback.push('Mínimo 8 caracteres');

        if (/[a-z]/.test(password)) strength++;
        else feedback.push('Letra minúscula');

        if (/[A-Z]/.test(password)) strength++;
        else feedback.push('Letra maiúscula');

        if (/[0-9]/.test(password)) strength++;
        else feedback.push('Número');

        if (/[^A-Za-z0-9]/.test(password)) strength++;
        else feedback.push('Caractere especial');

        let level = 'fraca';
        if (strength >= 4) level = 'forte';
        else if (strength >= 3) level = 'média';

        return { level, strength, feedback };
    }
}

// Instância global
window.authService = new AuthService();
