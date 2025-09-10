import React from 'react';
import './ItemsByFinalOrderIdComponent.css';

const ItemsByFinalOrderIdComponent = ({ orderItemsList }) => {
    const orderItems = Array.isArray(orderItemsList) ? orderItemsList : [];

    console.log("orderItemsList >>>", orderItems); // debugging

    return (
        <div className='container-modal-show-items'>
            <div className='table-responsive-container'>
                <table className='table table-bordered table-hover'>
                    <thead>
                        <tr>
                            <th>Image</th>
                            <th>Meal name</th>
                            {/* <th>Meal type</th> */}
                            <th>Description</th>
                            <th>Price</th>
                            <th>Quantity</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orderItems.map(item => (
                            <tr key={item.mealId}>
                                <td>
                                    <img
                                        src={item.mealImageName ? `/images/meals/${item.mealImageName}` : '/images/meals/default.jpg'}
                                        alt={item.mealName}
                                        className='mealPicModal'
                                    />
                                </td>
                                <td>{item.mealName}</td>
                                {/* <td>{item.mealTypeName || '-'}</td> */}
                                <td>{item.mealDescription}</td>
                                <td>₹{item.mealPrice}</td>
                                <td>{item.quantity}</td>
                            </tr>
                        ))}
                        {orderItems.length === 0 && (
                            <tr><td colSpan="6" className='text-center'>No items found</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ItemsByFinalOrderIdComponent;
