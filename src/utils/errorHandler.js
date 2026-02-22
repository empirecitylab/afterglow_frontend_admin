import { Modal } from 'antd';

export const showErrorModal = (error, title = 'Error') => {
  let errorMessage = 'An unexpected error occurred';

  if (typeof error === 'string') {
    errorMessage = error;
  } else if (error?.response?.data) {
    errorMessage = error.response.data.message || error.response.data.error || JSON.stringify(error.response.data);
  } else if (error?.message) {
    errorMessage = error.message;
  }

  Modal.error({
    title,
    content: errorMessage,
    okText: 'Close',
  });
};

export const showSuccessModal = (message, title = 'Success') => {
  Modal.success({
    title,
    content: message,
    okText: 'Close',
  });
};

export const showWarningModal = (message, title = 'Warning') => {
  Modal.warning({
    title,
    content: message,
    okText: 'Close',
  });
};

export const showInfoModal = (message, title = 'Information') => {
  Modal.info({
    title,
    content: message,
    okText: 'Close',
  });
};
