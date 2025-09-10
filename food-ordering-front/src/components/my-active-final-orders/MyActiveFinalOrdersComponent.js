import MealService from '../../services/MealService'
import React, { useState, useEffect } from 'react'
import { Modal, Button } from 'react-bootstrap'
import './MyActiveFinalOrdersComponent.css';
import ItemsByFinalOrderIdComponent from '../final-order-by-id/ItemsByFinalOrderIdComponent';
import Moment from 'moment';
import UserService from "../../services/UserService";

const MyActiveFinalOrdersComponent = () => {
    const [myActiveFinalOrders, setMyActiveFinalOrders] = useState([]);
    const [orderItemsByFinalOrderId, setOrderItemsByFinalOrderId] = useState([]);
    const [show, setShow] = useState(false);
    const [activeOrderId, setActiveOrderId] = useState(null);

    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        fetchCurrentUser();
    }, []);

    const fetchCurrentUser = async () => {
        try {
            const response = await UserService.getCurrentUser(); // this calls your backend with token
            setCurrentUser(response.data);   // axios puts the actual user object inside response.data

            // load orders once user is known
            getMyActiveFinalOrders();
        } catch (error) {
            console.error("Error fetching current user:", error);
        }
    };


    const getMyActiveFinalOrders = () => {
        MealService.getMyActiveFinalOrders().then(response => {
            setMyActiveFinalOrders(response.data);
        });
    };

    const handleCancelOrder = async (orderId) => {
        try {
            if (!currentUser) {
                alert("No user found, please login again");
                return;
            }

            const userId = currentUser.id;
            const response = await fetch(
                `http://localhost:8080/api/finalOrder/cancelOrder/${orderId}/${userId}`,
                { method: "DELETE" }
            );

            const data = await response.text();
            if (data === "success") {
                alert("Order cancelled successfully!");
                getMyActiveFinalOrders();
            } else {
                alert("Cannot cancel this order!");
            }
        } catch (error) {
            console.error(error);
            alert("Error cancelling order!");
        }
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
        MealService.getOrderItemsByFinalOrderId(finalOrderId)
            .then((response) => {
                setOrderItemsByFinalOrderId(response.data);
                
            })
            .catch(error => console.log(error));
    };

    return (
        <>
            <div className='container-my-active-final-orders'>
                <div className='title-my-active-final-orders'>My active final orders</div>

                <div className='final-order-main-container'>
                    {myActiveFinalOrders.map(activeFinalOrder => (
                        <div className='final-order-card-container' key={activeFinalOrder.id}>
                            <div className='info-main-container'>
                                <div className='info-container'>
                                    <label className='label-desc'>ID:</label>
                                    <label className='label-content'>{activeFinalOrder.id}</label>
                                </div>
                                <div className='info-container'>
                                    <label className='label-desc'>Address:</label>
                                    <label className='label-content'>{activeFinalOrder.address}</label>
                                </div>
                                <div className='info-container'>
                                    <label className='label-desc'>Phone:</label>
                                    <label className='label-content'>{activeFinalOrder.phoneNumber}</label>
                                </div>
                                <div className='info-container'>
                                    <label className='label-desc'>Price:</label>
                                    <label className='label-content'>₹{activeFinalOrder.finalPrice}</label>
                                </div>
                                <div className='info-container'>
                                    <label className='label-desc'>Date:</label>
                                    <label className='label-content'>{Moment(activeFinalOrder.date).format("YYYY-MM-DD HH:mm:ss")}</label>
                                </div>
                                <div className='info-container'>
                                    <label className='label-desc'>Status:</label>
                                    <label className='label-content'>{activeFinalOrder.status}</label>
                                </div>
                            </div>

                            <div className='action-container'>
                                <button className='show-items-btn' onClick={() => handleShowItemsByFinalOrderId(activeFinalOrder.id)}>
                                    Show items
                                </button>

                                {/* Only show Cancel button if order is PENDING */}
                                {activeFinalOrder.status === "PENDING" && currentUser && (
                                    <button onClick={() => handleCancelOrder(activeFinalOrder.id)}>
                                        Cancel Order
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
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

export default MyActiveFinalOrdersComponent;
