/*eslint-disable */
import axios from 'axios';
import { showAlert } from './alert';

const stripe = Stripe(
  'pk_test_51UivclJ8y09pCMhsi3aoLNbnJ17qU5nopJtVfKkTcNJ5bEiY950HiTpzVbLgm5lgk9mZoNNIcVBzfkOTfd7fR0CD00goRLcnLg',
);

export const bookTour = async (tourId) => {
  // 1 ) Get checkout session from API
  try {
    const session = await axios({
      method: 'GET',
      url: `http://localhost:3000/api/v1/bookings/checkout-session/${tourId}`,
    });
    console.log(session);
    // 2 ) Create checkout form + charge credit card
    window.location.href = session.data.session.url;
  } catch (err) {
    console.log(err);
    showAlert('error', err);
  }
};
