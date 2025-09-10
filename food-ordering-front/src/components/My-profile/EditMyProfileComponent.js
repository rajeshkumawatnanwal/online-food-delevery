import React from 'react'

const EditMyProfileComponent = ({
  firstName, setFirstName,
  lastName, setLastName,
  email, setEmail,
  phoneNumber, setPhoneNumber,
  username,
  address, setAddress
}) => {
  return (
    <form>
      <div className='form-group mb-2'>
        <label>First name:</label>
        <input type="text" className="form-control"
          value={firstName} onChange={e => setFirstName(e.target.value)} />
      </div>

      <div className='form-group mb-2'>
        <label>Last name:</label>
        <input type="text" className="form-control"
          value={lastName} onChange={e => setLastName(e.target.value)} />
      </div>

      <div className='form-group mb-2'>
        <label>Email:</label>
        <input type="text" className="form-control"
          value={email} onChange={e => setEmail(e.target.value)} />
      </div>

      <div className='form-group mb-2'>
        <label>Phone number:</label>
        <input type="text" className="form-control"
          value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} />
      </div>

      <div className='form-group mb-2'>
        <label>Username:</label>
        <input type="text" className="form-control" value={username} disabled />
      </div>

      <div className='form-group mb-2'>
        <label>Address:</label>
        <input type="text" className="form-control"
          value={address} onChange={e => setAddress(e.target.value)} />
      </div>
    </form>
  )
}


export default EditMyProfileComponent
