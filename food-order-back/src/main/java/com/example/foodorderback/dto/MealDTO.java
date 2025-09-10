package com.example.foodorderback.dto;

import com.example.foodorderback.model.Meal;

public class MealDTO {

    private Long id;
    private String mealTypeName;
    private String name;
    private int price;
    private String image;
    private String imageName;
    private String description;

    // Default constructor
    public MealDTO() {}

    // Constructor from Meal entity
    public MealDTO(Meal meal) {
        this.id = meal.getId();
        if (meal.getMealType() != null) {
            this.mealTypeName = meal.getMealType().getTypeName(); // or getTypeName() depending on your model
        }
        this.name = meal.getName();
        this.price = meal.getPrice();
        this.image = meal.getImage();
        this.imageName = meal.getImageName();
        this.description = meal.getDescription();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getMealTypeName() { return mealTypeName; }
    public void setMealTypeName(String mealTypeName) { this.mealTypeName = mealTypeName; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public int getPrice() { return price; }
    public void setPrice(int price) { this.price = price; }

    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }

    public String getImageName() { return imageName; }
    public void setImageName(String imageName) { this.imageName = imageName; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
