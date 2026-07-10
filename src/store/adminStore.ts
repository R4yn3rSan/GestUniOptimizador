import { reactive } from 'vue';

export const adminStore = reactive({
  session: {
    isLoggedIn: false,
    rut: '',
    token: ''
  },
  login(rut: string, token: string) {
    this.session.isLoggedIn = true;
    this.session.rut = rut;
    this.session.token = token;
  },
  logout() {
    this.session.isLoggedIn = false;
    this.session.rut = '';
    this.session.token = '';
  }
});
