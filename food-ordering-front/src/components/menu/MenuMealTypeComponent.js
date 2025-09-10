// import React, { useState, useEffect } from 'react'
// import MealTypeService from '../../services/MealTypeService';
// import MealService from '../../services/MealService';
// import './MenuMealTypeComponent.css';
// import { Link, useNavigate } from 'react-router-dom';

// const MenuMealTypeComponent = () => {
//     const [mealTypes, setMealTypes] = useState([]);
//     const [allMeals, setAllMeals] = useState([]);
//     const navigate = useNavigate();

//     useEffect(() => {
//         getAllMealTypes();
//         getAllMeals();
//     }, []);

//     const getAllMealTypes = () => {
//         MealTypeService.getAllMealTypes()
//             .then((response) => setMealTypes(response.data))
//             .catch(error => console.log(error))
//     }

//     const getAllMeals = () => {
//         MealService.getAllMeals()
//             .then((response) => setAllMeals(response.data))
//             .catch(error => console.log(error))
//     }

//     const handleShowMeal = (meal) => {
//         navigate(`/meals-by-meal-type/${meal.mealTypeId}`);
//     }

//     return (
//         <div className='menu-page-container'>

//             {/* --- Meal Type Cards --- */}
//             <div className='container-mealType'>
//                 {mealTypes.map((mealType) => (
//                     <div className='card-meal-type' key={mealType.id}>
//                         <img
//                             className='image'
//                             src={
//                                 mealType.typeName === "Breakfast" ? "/images/breakfast.jpg" :
//                                     mealType.typeName === "Lunch" ? "/images/lunch.jpg" :
//                                         mealType.typeName === "Dinner" ? "/images/dinner.jpg" :
//                                             "/images/default.jpg"
//                             }
//                             alt={mealType.typeName}
//                         />
//                         <div className='name-container'>
//                             <h4 className='name-content'>{mealType.typeName}</h4>
//                         </div>
//                         <div className='description-container'>
//                             <p>food items for {mealType.description}</p>
//                         </div>
//                         <Link className='btn-see-items' to={`/meals-by-meal-type/${mealType.id}`}>
//                             Show items
//                         </Link>
//                     </div>
//                 ))}
//             </div>

//             {/* --- All Meals Cards --- */}
//             <div className='container-all-meals'>
//                 <h3>All Meals</h3>
//                 <div className='all-meals-grid'>
//                     {allMeals.map((meal) => (
//                         <div className='card-all-meals' key={meal.id}>
//                             <img
//                                 src={meal.imageName ? `/images/meals/${meal.imageName}` : '/images/meals/default.jpg'}
//                                 alt={meal.name}
//                             />
//                             <div className='meal-name'>{meal.name}</div>
//                             <div className='meal-price'>₹{meal.price}</div>
//                             <button
//                                 className='btn-order-now'
//                                 onClick={() => handleOrderNow(meal)} // call your existing order function
//                             >
//                                 Order Now
//                             </button>
//                         </div>
//                     ))}
//                 </div>
//             </div>
//         </div>
//     )
// }

// export default MenuMealTypeComponent;
import React, { useState, useEffect } from 'react'
import MealTypeService from '../../services/MealTypeService';
import MealService from '../../services/MealService';
import './MenuMealTypeComponent.css';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

const MenuMealTypeComponent = () => {
    const [mealTypes, setMealTypes] = useState([]);
    const [allMeals, setAllMeals] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        getAllMealTypes();
        getAllMeals();
    }, []);

    const getAllMealTypes = () => {
        MealTypeService.getAllMealTypes()
            .then((response) => setMealTypes(response.data))
            .catch(error => console.log(error))
    }

    const getAllMeals = () => {
        MealService.getAllMeals()
            .then((response) => setAllMeals(response.data))
            .catch(error => console.log(error))
    }

    const handleShowMeal = (meal) => {
        navigate(`/meals-by-meal-type/${meal.mealTypeId}`);
    }

    // --- Local handleOrderNow for individual meal cards ---
    const handleOrderNow = async (meal) => {
        try {
            const finalOrderDetails = {
                address: "", // optionally fetch from user profile
                phoneNumber: "",
                finalPrice: meal.price,
                itemsFromCart: [
                    {
                        mealId: meal.id,
                        mealName: meal.name,
                        mealDescription: meal.description,
                        mealImageName: meal.imageName,
                        mealPrice: meal.price,
                        quantity: 1
                    }
                ]
            }

            const response = await MealService.sendItemsForFinalOrder(finalOrderDetails);

            if (response?.data && Number(response.data) !== 0) {
                Swal.fire({
                    position: 'top',
                    icon: 'success',
                    title: `Successfully ordered ${meal.name}!`,
                    showConfirmButton: false,
                    timer: 1500
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Order failed',
                    text: 'Please try again.'
                });
            }
        } catch (err) {
            console.error('Error ordering meal:', err);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Something went wrong. Please try again.'
            });
        }
    }

    return (
        <div className='menu-page-container'>

            {/* --- Meal Type Cards --- */}
            <div className='container-mealType'>
                {mealTypes.map((mealType) => (
                    <div className='card-meal-type' key={mealType.id}>
                        <img
                            className='image'
                            src={
                                mealType.typeName === "Breakfast" ? "/images/breakfast.jpg" :
                                    mealType.typeName === "Lunch" ? "/images/lunch.jpg" :
                                        mealType.typeName === "Dinner" ? "/images/dinner.jpg" :
                                            "/images/default.jpg"
                            }
                            alt={mealType.typeName}
                        />
                        <div className='name-container'>
                            <h4 className='name-content'>{mealType.typeName}</h4>
                        </div>
                        <div className='description-container'>
                            <p>food items for {mealType.description}</p>
                        </div>
                        <Link className='btn-see-items' to={`/meals-by-meal-type/${mealType.id}`}>
                            Show items
                        </Link>
                    </div>
                ))}
            </div>

            {/* --- All Meals Cards --- */}
            <div className='container-all-meals'>
                <h3>All Meals</h3>
                <div className='all-meals-grid'>
                    {allMeals.map((meal) => (
                        <div className='card-all-meals' key={meal.id}>
                            <img
                                src={meal.imageName ? `/images/meals/${meal.imageName}` : '/images/meals/default.jpg'}
                                alt={meal.name}
                            />
                            <div className='meal-name'>{meal.name}</div>
                            <div className='meal-price'>₹{meal.price}</div>
                            <button
                                className='btn-order-now'
                                onClick={() => handleOrderNow(meal)}
                            >
                                Order Now
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default MenuMealTypeComponent;
