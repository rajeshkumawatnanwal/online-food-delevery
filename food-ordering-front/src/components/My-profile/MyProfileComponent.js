import React, { useState, useEffect } from 'react';
import UserService from '../../services/UserService';
// import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import './MyProfileComponent.css';
import EditMyProfileComponent from './EditMyProfileComponent';
import { Modal, Button } from 'react-bootstrap';
import EditPasswordComponent from './EditPasswordComponent';

const MyProfileComponent = () => {
  const [id, setId] = useState(null);

  const [firstName, setFirstName] = useState('');
  const [firstNameEdit, setFirstNameEdit] = useState('');

  const [lastName, setLastName] = useState('');
  const [lastNameEdit, setLastNameEdit] = useState('');

  const [username, setUsername] = useState('');
  const [usernameEdit, setUsernameEdit] = useState('');

  const [email, setEmail] = useState('');
  const [emailEdit, setEmailEdit] = useState('');

  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneNumberEdit, setPhoneNumberEdit] = useState('');

  const [address, setAddress] = useState('');
  const [addressEdit, setAddressEdit] = useState('');

  const [role, setRole] = useState('');

  const userEdit = {
    firstName: firstNameEdit,
    setFirstName: setFirstNameEdit,
    lastName: lastNameEdit,
    setLastName: setLastNameEdit,
    email: emailEdit,
    setEmail: setEmailEdit,
    phoneNumber: phoneNumberEdit,
    setPhoneNumber: setPhoneNumberEdit,
    username: usernameEdit,   // if you want it read-only
    address: addressEdit,
    setAddress: setAddressEdit,
  };


  const [show, setShow] = useState(false);
  const [showPassModal, setShowPassModal] = useState(false);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const passwordObj = { oldPassword, newPassword, setNewPassword, setOldPassword };

  useEffect(() => {
    getCurrentUser();
  }, []);

  const handleClose = () => setShow(false);
  const handleClosePassModal = () => {
    setShowPassModal(false);
    setOldPassword('');
    setNewPassword('');
  };
  const handleShowPassModal = () => setShowPassModal(true);
  const handleShow = () => {
    setShow(true);
    setFirstNameEdit(firstName);
    setLastNameEdit(lastName);
    setEmailEdit(email);
    setPhoneNumberEdit(phoneNumber);
    setUsernameEdit(username);
    setAddressEdit(address);
  };

  const getCurrentUser = () => {
    UserService.getCurrentUser()
      .then((response) => {
        console.log('Current user data:', response.data);
        const data = response.data;
        setId(data.id);
        setFirstName(data.firstName);
        setLastName(data.lastName);
        setEmail(data.email);
        setPhoneNumber(data.phoneNumber);
        setUsername(data.username);
        setAddress(data.address);
        setRole(data.role);
      })
      .catch((error) => console.log(error));
  };

  const handleSubmitChangePass = () => {
    if (!oldPassword.trim() || !newPassword.trim()) {
      alertInvalid('Invalid input, make sure everything is filled correctly!');
      return;
    }
    UserService.changePassword(passwordObj).then((response) => {
      const resp = response.data;
      if (resp === 'success') {
        alertSuccess('Successfully changed password!');
        getCurrentUser();
        handleClosePassModal();
      } else if (resp === 'fail') {
        alertInvalid("Your old and inserted password don't match!");
      }
    });
  };

  const handleSubmit = () => {
    if (
      !firstNameEdit.trim() ||
      !lastNameEdit.trim() ||
      !emailEdit.trim() ||
      !usernameEdit.trim() ||
      !phoneNumberEdit.trim() ||
      !addressEdit.trim()
    ) {
      alertInvalid('Invalid input, make sure everything is filled correctly!');
      return;
    }

    if (!validateEmail()) {
      alertInvalid('Invalid email! Make sure email is valid.');
      return;
    }

    if (!isValidNumber(phoneNumberEdit)) {
      alertInvalid('Invalid phone number or it has less than 5 digits');
      return;
    }

    UserService.updateUser(userEdit).then((response) => {
      const resp = response.data;
      if (resp === 'success') {
        alertSuccess('Successfully edited profile!');
        getCurrentUser();
      } else if (resp === 'invalid') {
        alertInvalid('Invalid input, try again!');
      } else if (resp === 'emailNotUnique') {
        alertInvalid('Email already exists!');
      } else if (resp === 'usernameNotUnique') {
        alertInvalid('Username already exists!');
      }
    }).finally(() => handleClose());
  };

  const validateEmail = () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEdit);

  const alertInvalid = (message) => {
    Swal.fire({ icon: 'error', title: 'Oops...', text: message });
  };

  const alertSuccess = (message) => {
    Swal.fire({ position: 'top', icon: 'success', title: message, showConfirmButton: false, timer: 1500 });
  };

  const isValidNumber = (input) => /^\d{5,}$/.test(input);

  return (
    <div className="my-profile-container">
      <h2 className="profile-title">My Profile</h2>
      <div className="profile-card">
        <div className="profile-item"><span>First Name:</span> {firstName}</div>
        <div className="profile-item"><span>Last Name:</span> {lastName}</div>
        <div className="profile-item"><span>Username:</span> {username}</div>
        <div className="profile-item"><span>Email:</span> {email}</div>
        <div className="profile-item"><span>Phone Number:</span> {phoneNumber}</div>
        <div className="profile-item"><span>Address:</span> {address}</div>
        <div className="profile-item"><span>Role:</span> {role}</div>

        <div className="profile-buttons">
          <button className="btn-edit" onClick={handleShow}>Edit Profile</button>
          <button className="btn-password" onClick={handleShowPassModal}>Change Password</button>
        </div>
      </div>

      {/* Modals */}
      <Modal show={show} onHide={handleClose}>
  <Modal.Header closeButton>
    <Modal.Title>Edit profile</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    <EditMyProfileComponent
      firstName={firstNameEdit}
      setFirstName={setFirstNameEdit}
      lastName={lastNameEdit}
      setLastName={setLastNameEdit}
      email={emailEdit}
      setEmail={setEmailEdit}
      phoneNumber={phoneNumberEdit}
      setPhoneNumber={setPhoneNumberEdit}
      username={usernameEdit} // you can keep it read-only
      address={addressEdit}
      setAddress={setAddressEdit}
    />
  </Modal.Body>
  <Modal.Footer>
    <Button variant="secondary" onClick={handleClose}>Close</Button>
    <Button variant="primary" onClick={handleSubmit}>Save changes</Button>
  </Modal.Footer>
</Modal>

      <Modal show={showPassModal} onHide={handleClosePassModal}>...</Modal>
    </div>
  );


};

export default MyProfileComponent;
