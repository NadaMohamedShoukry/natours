/* eslint-disable no-restricted-globals */
/* eslint-disable no-undef */
import '@babel/polyfill';
import axios from 'axios';
import { showAlert } from './alert';

export const login = async (email, password) => {
  try {
    const res = await axios({
      method: 'POST',
      url: 'http://localhost:3000/api/v1/users/login',
      data: {
        email,
        password,
      },
    });
    console.log(res.data);
    if (res.data.status === 'success') {
      showAlert('success', 'Logged in successfully!');
      window.setTimeout(() => {
        location.assign('/');
      }, 1500); // one and a half sec
    }
  } catch (err) {
    showAlert('error', err.response.data.message);
  }
};

export const logout = async () => {
  try {
    const res = await axios({
      method: 'GET',
      url: 'http://localhost:3000/api/v1/users/logout',
    });

    if (res.data.status === 'success') {
      showAlert('success', 'Logged out successfully!');
      // force a reload from the server and not from browser cache
      // without out the same page might be reloaded from the cache
      location.reload(true);
      // window.setTimeout(() => {
      //   location.assign('/login');
      // }, 1500); // one and a half sec
    }
  } catch (err) {
    showAlert('error', 'Error logging out! Please try again later.');
  }
};
