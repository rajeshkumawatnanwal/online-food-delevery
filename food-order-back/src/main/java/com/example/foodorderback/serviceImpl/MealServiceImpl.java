package com.example.foodorderback.serviceImpl;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.foodorderback.dto.MealDTO;
import com.example.foodorderback.model.Meal;
import com.example.foodorderback.repository.MealRepository;
import com.example.foodorderback.service.MealService;

@Service
public class MealServiceImpl implements MealService {

    @Autowired
    private MealRepository mealRepository;

    @Override
    public String isValidInput(Meal meal) {
        if (meal.getPrice() < 1 
                || meal.getMealType() == null 
                || meal.getName() == null 
                || meal.getName().trim().isEmpty()) {
            return "invalid";
        }
        return "valid";
    }

    @Override
    public String save(Meal meal) {
        try {
            mealRepository.save(meal);
            return "success";
        } catch (Exception e) {
            return "fail";
        }
    }

    @Override
    public List<MealDTO> findAll() {
        return mealRepository.findAll()
                .stream()
                .filter(meal -> !meal.isDeleted())
                .map(MealDTO::new)
                .collect(Collectors.toList());
    }

    @Override
    public List<MealDTO> getMealsByMealTypeId(Long mealTypeId) {
        return mealRepository.findAll()
                .stream()
                .filter(meal -> !meal.isDeleted() && meal.getMealType() != null
                        && meal.getMealType().getId().equals(mealTypeId))
                .map(MealDTO::new)
                .collect(Collectors.toList());
    }

    @Override
    public String delete(Long mealId) {
        try {
            Meal meal = mealRepository.findById(mealId).orElse(null);
            if (meal == null) return "fail";
            meal.setDeleted(true);
            mealRepository.save(meal);
            return "success";
        } catch (Exception e) {
            return "fail";
        }
    }

    @Override
    public Meal findOne(Long id) {
        return mealRepository.findById(id).orElse(null);
    }

    @Override
    public String editMeal(Meal meal) {
        if (isValidInput(meal).equals("invalid")) {
            return "invalid";
        }
        try {
            Meal m = mealRepository.findById(meal.getId()).orElse(null);
            if (m == null) return "fail";
            m.setName(meal.getName());
            m.setPrice(meal.getPrice());
            m.setMealType(meal.getMealType());
            m.setImage(meal.getImage());
            m.setImageName(meal.getImageName());
            m.setDescription(meal.getDescription());
            mealRepository.save(m);
            return "success";
        } catch (Exception e) {
            return "fail";
        }
    }
}
