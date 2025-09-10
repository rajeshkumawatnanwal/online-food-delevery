import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Modal, Button } from 'react-bootstrap';
import MealService from '../../services/MealService';
import ItemsByFinalOrderIdComponent from './ItemsByFinalOrderIdComponent';
import Moment from 'moment';
import 'bootstrap/dist/css/bootstrap.min.css'; // Bootstrap first
import './FinalOrderByIdComponent.css';


const FinalOrderByIdComponent = () => {
    const { id } = useParams(); // final order ID from URL
    const [finalOrder, setFinalOrder] = useState({});
    const [orderItems, setOrderItems] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [currentUser, setCurrentOrderId,setCurrentUser] = useState(null);

    useEffect(() => {
        fetchFinalOrderById(id);
        fetchCurrentUser();
    }, [id]);

    // Fetch final order by ID
    const fetchFinalOrderById = async (orderId) => {
        try {
            const response = await MealService.getFinalOrderById(orderId);
            setFinalOrder(response.data);
        } catch (error) {
            console.error('Error fetching final order:', error);
        }
    };

    // Fetch current logged-in user
    const fetchCurrentUser = async () => {
        try {
            const res = await fetch('http://localhost:8080/api/user/current');
            const data = await res.json();
            setCurrentUser(data);
        } catch (error) {
            console.error('Error fetching current user:', error);
        }
    };

    // Show items modal
    const handleShowItems = async (orderId) => {
    try {
      const response = await MealService.getOrderItemsByFinalOrderId(orderId);

      const items = Array.isArray(response.data) ? response.data : [];
      setOrderItems(items);
      setCurrentOrderId(orderId);
      setShowModal(true);
    } catch (error) {
      console.error("Error fetching order items:", error);
      setOrderItems([]);
      setCurrentOrderId(orderId);
      setShowModal(true); // show modal even if empty
    }
  };

    const handleCloseModal = () => {
        setShowModal(false);
        setOrderItems([]);
    };

    // Cancel order
    const handleCancelOrder = async (orderId) => {
        if (!currentUser) return alert('User not found. Please login.');
        try {
            const response = await fetch(
                `http://localhost:8080/api/finalOrder/cancelOrder/${orderId}/${currentUser.id}`,
                { method: 'DELETE' }
            );
            const result = await response.text();
            if (result === 'success') {
                alert('Order cancelled successfully!');
                fetchFinalOrderById(id); // refresh
            } else {
                alert('Cannot cancel this order!');
            }
        } catch (error) {
            console.error('Error cancelling order:', error);
        }
    };

    return (
        <div className='container-final-order'>
            <div className='title-id-final-order'>Final order with ID: {id}</div>

            <div className='final-order-card-container'>
                <div className='info-main-container'>
                    <div className='info-container'>
                        <label className='label-desc'>Address:</label>
                        <label className='label-content'>{finalOrder.address}</label>
                    </div>
                    <div className='info-container'>
                        <label className='label-desc'>Phone:</label>
                        <label className='label-content'>{finalOrder.phoneNumber}</label>
                    </div>
                    <div className='info-container'>
                        <label className='label-desc'>Price:</label>
                        <label className='label-content'>₹{finalOrder.finalPrice}</label>
                    </div>
                    <div className='info-container'>
                        <label className='label-desc'>Date:</label>
                        <label className='label-content'>
                            {finalOrder.date ? Moment(finalOrder.date).format('YYYY-MM-DD HH:mm:ss') : ''}
                        </label>
                    </div>
                    <div className='info-container'>
                        <label className='label-desc'>Status:</label>
                        <label className='label-content'>{finalOrder.status}</label>
                    </div>
                </div>

                <div className='action-container'>
                    <button className='show-items-btn' onClick={() => handleShowItems(finalOrder.id)}>
                        Show Items
                    </button>

                    {(finalOrder.status === 'PENDING' || finalOrder.status === 'IN PREPARATION') && (
                        <button className="btn1-cancel-order" onClick={() => handleCancelOrder(finalOrder.id)}>Cancel Order</button>
                    )}
                </div>
            </div>

            <Modal centered show={showModal} onHide={handleCloseModal} size='lg'>
                <Modal.Header closeButton>
                    <Modal.Title>Ordered items for ID: {id}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <ItemsByFinalOrderIdComponent orderItemsList={orderItems} />
                </Modal.Body>
                <Modal.Footer>
                    <Button variant='secondary' onClick={handleCloseModal}>
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
};

export default FinalOrderByIdComponent;
