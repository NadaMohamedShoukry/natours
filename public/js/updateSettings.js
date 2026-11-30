import axios from 'axios';
import { showAlert } from './alert';

export const updateUserData = async (name, email) => {
  try {
    const res = await axios({
      method: 'PATCH',
      url: 'http://localhost:3000/api/v1/users/updateMe',
      data: {
        name,
        email,
      },
    });
    console.log(res.data);
    if (res.data.status === 'success') {
      showAlert('success', 'Your data updated successfully!');
      location.reload(true);
    }
  } catch (err) {
    showAlert('error', err.response.data.message);
  }
};
