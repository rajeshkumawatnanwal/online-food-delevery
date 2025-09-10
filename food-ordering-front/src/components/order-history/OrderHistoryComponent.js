import MealService from '../../services/MealService'
import React, { useState, useEffect } from 'react'
import Swal from 'sweetalert2';
import { Modal, Button } from 'react-bootstrap'
import './OrderHistoryComponent.css';
import ItemsByFinalOrderIdComponent from '../final-order-by-id/ItemsByFinalOrderIdComponent';
import Moment from 'moment';

const OrderHistoryComponent = () => {
  const [allDeliveredFinalOrders, setAllDeliveredFinalOrders] = useState([]);
  const [orderItemsByFinalOrderId, setOrderItemsByFinalOrderId] = useState([]);
  const [show, setShow] = useState(false);
  const [activeOrderId, setActiveOrderId] = useState(null);

  const role = localStorage.role; // check logged-in role (ADMIN / USER)

  useEffect(() => {
    if (role === "ADMIN") {
      getAllDeliveredFinalOrders();
    } else {
      getMyDeliveredFinalOrders();
    }
  }, [role]);

  const getAllDeliveredFinalOrders = () => {
    MealService.getAllDeliveredFinalOrders().then(response => {
      setAllDeliveredFinalOrders(response.data);
    }).catch(err => console.error(err));
  };

  const getMyDeliveredFinalOrders = () => {
    MealService.getMyDeliveredFinalOrders().then(response => {
      setAllDeliveredFinalOrders(response.data);
    }).catch(err => console.error(err));
  };

  const handleShowItemsByFinalOrderId = (finalOrderId) => {
    getOrderItemsByFinalOrderId(finalOrderId);
    setActiveOrderId(finalOrderId);
    setShow(true);
  };

  const handleClose = () => {
    setShow(false);
    setOrderItemsByFinalOrderId([]);
  };

  const getOrderItemsByFinalOrderId = (finalOrderId) => {
    MealService.getOrderItemsByFinalOrderId(finalOrderId).then((response) => {
      setOrderItemsByFinalOrderId(response.data);
    }).catch(error => {
      console.log(error);
    });
  };

  const alertAreYouSureDelete = (id) => {
    Swal.fire({
      title: 'Are you sure?',
      text: `If you click yes, final order with ID: ${id} will be deleted from the database!`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        deleteFinalOrder(id);
      }
    });
  };

  const deleteFinalOrder = (finalOrderId) => {
    MealService.deleteFinalOrder(finalOrderId).then((response) => {
      if (response.data === "success") {
        alertSuccess("Successfully deleted final order and all its order items!");
        getAllDeliveredFinalOrders(); // only admins call delete
      } else {
        alertFail();
      }
    }).catch(error => {
      console.log(error);
    });
  };

  const alertSuccess = (message) => {
    Swal.fire({
      position: 'top',
      icon: 'success',
      title: message,
      showConfirmButton: false,
      timer: 1500
    });
  };

  const alertFail = () => {
    Swal.fire({
      icon: 'error',
      title: 'Oops...',
      text: 'Something went wrong!'
    });
  };

  return (
    <>
      <div className='container'>
        <div className='title-order-history'>Order history</div>
        <table id='table' className='table table-hover tableElement'>
          <thead className='thead-name'>
            <tr>
              <th className='theadth'>ID</th>
              <th className='theadth'>Address</th>
              <th className='theadth'>Phone number</th>
              <th className='theadth'>Date</th>
              <th className='theadth'>Status</th>
              <th className='theadth'>Final price</th>
              <th className='theadth'>Orders</th>
              {role === "ADMIN" && <th className='theadth'>Action</th>}
            </tr>
          </thead>
          <tbody>
            {allDeliveredFinalOrders.map(order =>
              <tr key={order.id}>
                <td className='td-content'>{order.id}</td>
                <td className='td-content'>{order.address}</td>
                <td className='td-content'>{order.phoneNumber}</td>
                <td className='td-content'>{Moment(order.date).format("YYYY-MM-DD HH:mm:ss")}</td>
                <td className='td-content'>{order.status}</td>
                <td className='td-content'>₹{order.finalPrice}</td>
                <td className='td-content'>
                  <button className='btn btn-success' onClick={() => handleShowItemsByFinalOrderId(order.id)}>
                    Show items
                  </button>
                </td>
                {role === "ADMIN" && (
                  <td className='td-content'>
                    <button className='btn btn-danger'
                      onClick={() => alertAreYouSureDelete(order.id)}
                      style={{ marginLeft: "5px" }}>
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal size='lg' centered show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Ordered items for id: {activeOrderId}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <ItemsByFinalOrderIdComponent orderItemsList={orderItemsByFinalOrderId} />
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>Close</Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default OrderHistoryComponent;
