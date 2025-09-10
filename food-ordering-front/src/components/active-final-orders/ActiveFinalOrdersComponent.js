import MealService from '../../services/MealService';
import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { Modal, Button, Form } from 'react-bootstrap';
import ItemsByFinalOrderIdComponent from '../final-order-by-id/ItemsByFinalOrderIdComponent';
import Moment from 'moment';
import './ActiveFinalOrdersComponent.css';

export const ActiveFinalOrdersComponent = () => {
    const [allActiveFinalOrders, setAllActiveFinalOrders] = useState([]);
    const [orderItemsByFinalOrderId, setOrderItemsByFinalOrderId] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [activeOrderId, setActiveOrderId] = useState(null);

    const statusOptions = ["ORDERED", "IN PREPARATION", "IN DELIVERY"];

    useEffect(() => {
        fetchAllActiveFinalOrders();
    }, []);

    // Fetch all active final orders
    const fetchAllActiveFinalOrders = async () => {
        try {
            const response = await MealService.getAllActiveFinalOrders();
            setAllActiveFinalOrders(response.data);
        } catch (error) {
            console.error("Error fetching active orders:", error);
        }
    };

    // Show items modal for a specific order
    const handleShowItemsByFinalOrderId = async (orderId) => {
        console.log("Clicked order ID:", orderId); // Debugging
        setActiveOrderId(orderId); // Set the current order ID BEFORE API call
        setOrderItemsByFinalOrderId([]); // Clear previous items

        try {
            const response = await MealService.getOrderItemsByFinalOrderId(orderId);
            console.log(`Items for order ${orderId}:`, response.data); // Debugging
            const items = Array.isArray(response.data) ? response.data : [];
            setOrderItemsByFinalOrderId(items);
            setShowModal(true);
        } catch (error) {
            console.error(`Error fetching items for order ${orderId}:`, error);
            setOrderItemsByFinalOrderId([]);
            setShowModal(true); // still show modal even if empty
        }
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setOrderItemsByFinalOrderId([]);
        setActiveOrderId(null);
    };

    const changeFinalOrderStatus = async (orderId, status) => {
        try {
            const payload = { activeOrderId: orderId, status };
            const response = await MealService.changeFinalOrderStatus(payload);
            if (response.data === "success") {
                Swal.fire({ icon: 'success', title: 'Status changed!', timer: 1500, showConfirmButton: false });
                fetchAllActiveFinalOrders();
            } else {
                Swal.fire({ icon: 'error', title: 'Failed to change status' });
            }
        } catch (error) {
            console.error(error);
        }
    };

    const deleteFinalOrder = async (orderId) => {
        try {
            const response = await MealService.deleteFinalOrder(orderId);
            if (response.data === "success") {
                Swal.fire({ icon: 'success', title: 'Deleted successfully!', timer: 1500, showConfirmButton: false });
                fetchAllActiveFinalOrders();
            } else {
                Swal.fire({ icon: 'error', title: 'Failed to delete order' });
            }
        } catch (error) {
            console.error(error);
        }
    };

    const alertAreYouSureDelete = (orderId) => {
        Swal.fire({
            title: 'Are you sure?',
            text: `Deleting final order ID: ${orderId}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, delete it!'
        }).then((result) => {
            if (result.isConfirmed) deleteFinalOrder(orderId);
        });
    };

    return (
        <>
            <div className='container'>
                <div className='title-active-final-orders'>Active final orders</div>
                <table className='table table-hover'>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Address</th>
                            <th>Phone</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Price</th>
                            <th>Orders</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {allActiveFinalOrders.map(order => (
                            <tr key={order.id}>
                                <td>{order.id}</td>
                                <td>{order.address}</td>
                                <td>{order.phoneNumber}</td>
                                <td>{Moment(order.date).format('YYYY-MM-DD HH:mm:ss')}</td>
                                <td>{order.status}</td>
                                <td>₹{order.finalPrice}</td>
                                <td>
                                    <button className='btn btn-success' onClick={() => handleShowItemsByFinalOrderId(order.id)}>
                                        Show items
                                    </button>
                                </td>
                                <td>
                                    {localStorage.role === 'EMPLOYEE' && (
                                        <Form.Select value={order.status} onChange={(e) => changeFinalOrderStatus(order.id, e.target.value)}>
                                            {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                                        </Form.Select>
                                    )}
                                    {localStorage.role === 'ADMIN' && (
                                        <button className='btn btn-danger' onClick={() => alertAreYouSureDelete(order.id)}>Delete</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal size='lg' centered show={showModal} onHide={handleCloseModal}>
                <Modal.Header closeButton>
                    <Modal.Title>Ordered items for ID: {activeOrderId}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <ItemsByFinalOrderIdComponent orderItemsList={orderItemsByFinalOrderId} />
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseModal}>Close</Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};
