package com.example.foodorderback.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.foodorderback.model.User;

public interface UserRepository extends JpaRepository<User, Long> {

    User findByUsername(String username);
	User findByEmail(String email);

}
