import React, { useState, useEffect } from 'react'
import MealService from '../../services/MealService'
import { Modal, Button } from 'react-bootstrap'
import { useNavigate, useParams } from 'react-router-dom';
import MealQuantityComponent from './MealQuantityComponent';
import { addItem } from '../../store-redux/cart/cartSlice';
import { useDispatch } from 'react-redux';
import Swal from 'sweetalert2';
import './ListMealByMealTypeComponent.css';
import UserService from '../../services/UserService';


import { deleteAllItems } from '../../store-redux/cart/cartSlice';





const ListMealByMealTypeComponent = () => {

    const { mealTypeId } = useParams();

    const [meals, setMeals] = useState([]);

    const [mealQuantity, setMealQuantity] = useState(1);

    const [show, setShow] = useState(false);

    const [id, setId] = useState(0);
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [image, setImage] = useState('');
    const [mealType, setMealType] = useState(undefined);
    const [imageName, setImageName] = useState('');

    const [description, setDescription] = useState('');

    const meal = { id, name, mealType, price, image };


    const mealQuantityObj = { mealQuantity, setMealQuantity };

    const dispatch = useDispatch();

    const navigate = useNavigate();

    const [dataFetchingComplete, setDataFetchingComplete] = useState(false);
    useEffect(() => {
        const fetchMeals = () => {
            MealService.getMealsByMealTypeId(mealTypeId)
                .then((response) => {
                    setMeals(response.data);
                    setDataFetchingComplete(true);
                    console.log("meals" + JSON.stringify(response.data));
                })
                .catch(error => console.log(error));
        };

        fetchMeals();
    }, [mealTypeId]); // Only re-run if mealTypeId changes


    const handleShowMealQuantity = (meal) => {
        setId(meal.id);
        setName(meal.name);
        setPrice(meal.price);

        setMealType(meal.mealType)
        setImage(meal.image);
        setImageName(meal.imageName);
        setDescription(meal.description);
        setMealQuantity(1);
        setShow(true);
    };

    const handleClose = () => {
        setShow(false);
        setId(null);
        setName('');
        setPrice('');
        setImage('');
        setImageName('');
        setDescription('');
        setMealType(undefined);
        setMealQuantity(1);
    }
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        fetchCurrentUser();
    }, []);

    const fetchCurrentUser = async () => {
        try {
            const response = await UserService.getCurrentUser();
            setCurrentUser(response.data);
        } catch (error) {
            console.error("Failed to fetch current user:", error);
        }
    };



    const handleAddItemToCart = () => {
        // console.log("orderitem" + JSON.stringify(orderItem));
        let orderItem = {
            mealId: id, mealName: name, mealTypeName: meal.mealTypeName
            , mealDescription: description, mealImage: image, mealImageName: imageName, mealPrice: price, quantity: mealQuantity
        };
        if (orderItem.quantity > 0) {
            dispatch(addItem(orderItem));
            alertSuccess('Successfully added item to cart!');
            setTimeout(() => handleClose(), 1500);
        }
        else {
            alertInvalidInput('Invalid input, quantity must be positve number!');
        }
    }

    const alertSuccess = (message) => {
        Swal.fire({
            position: 'top',
            icon: 'success',
            title: message,
            showConfirmButton: false,
            timer: 1500
        });
    }


    // const handleOrderNow = (meal) => {
    //     const finalOrderDetails = {
    //         items: [
    //             {
    //                 mealId: meal.id,
    //                 mealName: meal.name,
    //                 mealTypeName: meal.mealTypeName,
    //                 mealDescription: meal.description,
    //                 mealImage: meal.image,
    //                 mealImageName: meal.imageName,
    //                 mealPrice: meal.price,
    //                 quantity: 1
    //             }
    //         ]
    //     };

    //     MealService.sendItemsForFinalOrder(finalOrderDetails).then((response) => {
    //         const responseFromServer = response.data;
    //         if (responseFromServer !== 0) {
    //             dispatch(deleteAllItems());
    //             if (localStorage.token === null || localStorage.token === undefined) {
    //                 Swal.fire({
    //                     icon: "info",
    //                     title: "Order received!",
    //                     text: `Order ID: ${responseFromServer}`,
    //                 });
    //             } else {
    //                 Swal.fire({
    //                     position: 'top',
    //                     icon: 'success',
    //                     title: 'Successfully ordered!',
    //                     showConfirmButton: false,
    //                     timer: 1500
    //                 });
    //                 setTimeout(() => navigate("/my-active-final-orders"), 1500);
    //             }
    //         }
    //     }).catch(error => {
    //         console.error("Error placing order:", error);
    //         Swal.fire({
    //             icon: "error",
    //             title: "Oops...",
    //             text: "Failed to place order. Please try again.",
    //         });
    //     });
    // };

    // Put this inside the component (replace existing handleOrderNow)
    const handleOrderNow = async (meal) => {
        try {
            // Build a minimal finalOrder object similar to what your Cart flow sends
            const finalOrderDetails = {
                address: currentUser?.address || "",      // fallback if not loaded
                phoneNumber: currentUser?.phoneNumber || "",
                finalPrice: meal.price,
                itemsFromCart: [
                    {
                        mealId: meal.id,
                        mealName: meal.name,
                        mealDescription: meal.description,
                        mealImage: meal.image,
                        mealImageName: meal.imageName,
                        mealPrice: meal.price,
                        quantity: 1
                    }
                ]
            };


            console.log('Sending finalOrderDetails:', finalOrderDetails);

            // call backend
            const response = await MealService.sendItemsForFinalOrder(finalOrderDetails);

            // ALWAYS log the full response so we can see what's coming back
            console.log('Full backend response:', response);

            // response.data might be: orderId (number), 0 (failure), an error-string, or even undefined
            const respData = response?.data;
            if (respData && Number(respData) !== 0) {
                // success: clear cart (if needed) and redirect / show message
                // reuse your success UI – example:
                Swal.fire({
                    position: 'top',
                    icon: 'success',
                    title: 'Successfully ordered item!',
                    showConfirmButton: false,
                    timer: 1500
                });
                // navigate to active orders after the toast
                setTimeout(() => navigate('/my-active-final-orders'), 1500);
                return;
            }

            // If backend returned 0 or falsy -> show explicit message and dump response
            console.warn('Order request returned unexpected value:', respData);
            Swal.fire({
                icon: 'error',
                title: 'Something went wrong while placing the order',
                text: `Server returned: ${JSON.stringify(respData)}`,
            });
        } catch (err) {
            // log full error (network-level or axios-level)
            console.error('Error placing order:', err, err?.response);
            // Show user-friendly message
            Swal.fire({
                icon: 'error',
                title: 'Could not place order',
                text: err?.response?.data || err.message || 'Please try again later.',
            });
        }
    };



    const alertInvalidInput = (message) => {
        Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: message
        });
    }

    const navigateToCart = () => {
        navigate("/cart");
    }

    return (
        <>
            {dataFetchingComplete && meals.length === 0 && <div className='title-empty-meal-type'>Sorry, there are no offers for this category</div>}
            {meals.length !== 0 && <div className='container-meal-by-meal-type'>
                <div className='meal-type-title'>
                    <div className='meal-type-title-text'>
                        <div className='meal-type-title-desc'>Category: </div>
                        {meals[0]?.mealTypeName || "No category"}

                    </div>
                </div>

                <div className='container-meals-by-meal-type'>
                    {
                        meals.map((meal) => {
                            return (
                                <div className='card-meals-by-meal-type' key={meal.id}>
                                    <img
                                        className='meal-image'
                                        src={meal.imageName
                                            ? `/images/meals/${meal.imageName}`
                                            : '/images/meals/default.jpg'}
                                        alt={meal.name}
                                    />
                                    <div className='name-container'>
                                        <h4 className='name-content'>{meal.name}</h4>
                                    </div>
                                    <div className='meal-info-container'>
                                        <div className='meal-description'>{meal.description}</div>
                                        <div className='meal-price'>₹{meal.price} </div>
                                    </div>
                                    <button className='btn-add-to-cart' onClick={() => handleShowMealQuantity(meal)}>
                                        Add to cart
                                        <svg className='cart-icon-svg' xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 0 576 512"><path d="M0 24C0 10.7 10.7 0 24 0H69.5c22 0 41.5 12.8 50.6 32h411c26.3 0 45.5 25 38.6 50.4l-41 152.3c-8.5 31.4-37 53.3-69.5 53.3H170.7l5.4 28.5c2.2 11.3 12.1 19.5 23.6 19.5H488c13.3 0 24 10.7 24 24s-10.7 24-24 24H199.7c-34.6 0-64.3-24.6-70.7-58.5L77.4 54.5c-.7-3.8-4-6.5-7.9-6.5H24C10.7 48 0 37.3 0 24zM128 464a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zm336-48a48 48 0 1 1 0 96 48 48 0 1 1 0-96z" /></svg>
                                    </button>
                                    <button
                                        className='btn-order-now'
                                        style={{ marginTop: '10px' }}
                                        onClick={() => handleOrderNow(meal)}
                                    >
                                        Order Now
                                    </button>

                                </div>
                            )
                        })
                    }
                </div>

                <button className="btn-go-to-cart" onClick={navigateToCart}>
                    Go to cart
                    <svg className='cart-icon' xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 0 576 512"><path d="M0 24C0 10.7 10.7 0 24 0H69.5c22 0 41.5 12.8 50.6 32h411c26.3 0 45.5 25 38.6 50.4l-41 152.3c-8.5 31.4-37 53.3-69.5 53.3H170.7l5.4 28.5c2.2 11.3 12.1 19.5 23.6 19.5H488c13.3 0 24 10.7 24 24s-10.7 24-24 24H199.7c-34.6 0-64.3-24.6-70.7-58.5L77.4 54.5c-.7-3.8-4-6.5-7.9-6.5H24C10.7 48 0 37.3 0 24zM128 464a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zm336-48a48 48 0 1 1 0 96 48 48 0 1 1 0-96z" /></svg>
                </button>
            </div>}

            <Modal show={show} onHide={handleClose} dialogClassName="modalCustomInsert" className="d-flex align-items-center justify-content-center">
                <Modal.Header closeButton>
                    <Modal.Title>Insert quantity</Modal.Title>
                </Modal.Header>

                <Modal.Body>
                    <MealQuantityComponent meal={meal} mealQuantity={mealQuantityObj} />
                </Modal.Body>

                <Modal.Footer>
                    <Button variant="primary" onClick={() => handleAddItemToCart()}>Confirm</Button>
                    <Button variant="secondary" onClick={handleClose}>Close</Button>
                </Modal.Footer>
            </Modal>
        </>

    )
}

export default ListMealByMealTypeComponent