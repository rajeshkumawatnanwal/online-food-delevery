package com.example.foodorderback.serviceImpl;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.foodorderback.dto.FinalOrderDTO;
import com.example.foodorderback.dto.FinalOrderIdAndStatusDTO;
import com.example.foodorderback.dto.ItemFromCartDTO;
import com.example.foodorderback.dto.OrderItemDTO;
import com.example.foodorderback.model.FinalOrder;
import com.example.foodorderback.model.OrderItem;
import com.example.foodorderback.model.User;
import com.example.foodorderback.repository.FinalOrderRepository;
import com.example.foodorderback.repository.OrderItemRepository;
import com.example.foodorderback.service.FinalOrderService;
import com.example.foodorderback.service.MealService;
import com.example.foodorderback.service.UserService;

@Service
public class FinalOrderServiceImpl implements FinalOrderService {

    @Autowired
    private FinalOrderRepository finalOrderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private MealService mealService;

    // Get all active orders (PENDING or IN PREPARATION)
    @Override
    public List<FinalOrderDTO> getAllActiveFinalOrders() {
        List<FinalOrderDTO> result = new ArrayList<>();
        for (FinalOrder fo : finalOrderRepository.findAllByOrderByDateDesc()) {
            if ("PENDING".equals(fo.getStatus()) || "IN PREPARATION".equals(fo.getStatus())) {
                result.add(new FinalOrderDTO(fo));
            }
        }
        return result;
    }

    // Cancel a pending order for a specific user
    @Override
    public String cancelOrder(Long finalOrderId, Long userId) {
        try {
            FinalOrder finalOrder = finalOrderRepository.findById(finalOrderId).orElse(null);
            if (finalOrder == null || finalOrder.getUser() == null || !finalOrder.getUser().getId().equals(userId)) {
                return "fail: unauthorized";
            }
            if ("PENDING".equals(finalOrder.getStatus())) {
                finalOrderRepository.delete(finalOrder);
                return "success";
            }
            return "fail: cannot cancel order in this status";
        } catch (Exception e) {
            e.printStackTrace();
            return "fail: error occurred";
        }
    }

    // Get all active orders for a specific user
    @Override
    public List<FinalOrderDTO> getAllMyActiveFinalOrders(Long currentUserId) {
        List<FinalOrderDTO> result = new ArrayList<>();
        for (FinalOrder fo : finalOrderRepository.findByUserIdOrderByDateDesc(currentUserId)) {
            if ("PENDING".equals(fo.getStatus()) || "IN PREPARATION".equals(fo.getStatus())) {
                result.add(new FinalOrderDTO(fo));
            }
        }
        return result;
    }

    // Get all delivered orders for a specific user
    @Override
    public List<FinalOrderDTO> getAllMyDeliveredFinalOrders(Long currentUserId) {
        List<FinalOrderDTO> result = new ArrayList<>();
        for (FinalOrder fo : finalOrderRepository.findByUserIdOrderByDateDesc(currentUserId)) {
            if ("DELIVERED".equals(fo.getStatus())) {
                result.add(new FinalOrderDTO(fo));
            }
        }
        return result;
    }

    // Get all delivered orders (admin)
    @Override
    public List<FinalOrderDTO> getAllDeliveredFinalOrders() {
        List<FinalOrderDTO> result = new ArrayList<>();
        for (FinalOrder fo : finalOrderRepository.findAll()) {
            if ("DELIVERED".equals(fo.getStatus())) {
                result.add(new FinalOrderDTO(fo));
            }
        }
        return result;
    }

    @Override
    public FinalOrder findOne(Long id) {
        return finalOrderRepository.findById(id).orElse(null);
    }

    @Override
    public FinalOrder save(FinalOrder finalOrder) {
        return finalOrderRepository.save(finalOrder);
    }

    // Create a final order from items in cart
    @Override
    public Long makeFinalOrder(OrderItemDTO orderItemDTO) {
        try {
            FinalOrder finalOrder = new FinalOrder();
            finalOrder.setDate(new Date());
            finalOrder.setStatus("PENDING");
            finalOrder.setFinalPrice(orderItemDTO.getFinalPrice());

            User loggedUser = userService.getCurrentUser();
            if (loggedUser != null) {
                finalOrder.setAddress(loggedUser.getAddress());
                finalOrder.setPhoneNumber(loggedUser.getPhoneNumber());
                finalOrder.setUser(loggedUser);
            } else {
                finalOrder.setAddress(orderItemDTO.getAddress());
                finalOrder.setPhoneNumber(orderItemDTO.getPhoneNumber());
            }

            FinalOrder savedFinalOrder = save(finalOrder);

            for (ItemFromCartDTO itc : orderItemDTO.getItemsFromCart()) {
                OrderItem orderItem = new OrderItem();
                orderItem.setMeal(mealService.findOne(itc.getMealId()));
                orderItem.setMealDescription(itc.getMealDescription());
                orderItem.setMealImageName(itc.getMealImageName());
                orderItem.setMealName(itc.getMealName());
                orderItem.setMealPrice(itc.getMealPrice());
                orderItem.setMealTypeName(itc.getMealTypeName());
                orderItem.setQuantity(itc.getQuantity());
                orderItem.setFinalOrder(savedFinalOrder);
                orderItemRepository.save(orderItem);
            }

            return savedFinalOrder.getId();
        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Failed to create final order", e);
        }
    }

    // Mark final order as delivered
    @Override
    public String setFinalOrderToDelivered(Long finalOrderId) {
        try {
            FinalOrder finalOrder = findOne(finalOrderId);
            if (finalOrder != null) {
                finalOrder.setStatus("DELIVERED");
                save(finalOrder);
                return "success";
            }
            return "fail";
        } catch (Exception e) {
            e.printStackTrace();
            return "fail";
        }
    }

    // Change status of a final order
    @Override
    public String changeFinalOrderStatus(FinalOrderIdAndStatusDTO foIdStatus) {
        try {
            FinalOrder finalOrder = findOne(foIdStatus.getActiveOrderId());
            if (finalOrder != null) {
                finalOrder.setStatus(foIdStatus.getStatus());
                save(finalOrder);
                return "success";
            }
            return "fail";
        } catch (Exception e) {
            e.printStackTrace();
            return "fail";
        }
    }

    // Delete final order and its items
    @Override
    public String delete(Long finalOrderId) {
        try {
            FinalOrder finalOrder = findOne(finalOrderId);
            if (finalOrder != null) {
                List<OrderItem> itemsToDelete = orderItemRepository.findAll();
                for (OrderItem oi : itemsToDelete) {
                    if (oi.getFinalOrder().getId().equals(finalOrderId)) {
                        orderItemRepository.delete(oi);
                    }
                }
                finalOrderRepository.delete(finalOrder);
                return "success";
            }
            return "fail";
        } catch (Exception e) {
            e.printStackTrace();
            return "fail";
        }
    }
}
