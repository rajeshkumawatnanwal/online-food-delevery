package com.example.foodorderback.repository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.foodorderback.model.FinalOrder;
@Repository
public interface FinalOrderRepository extends JpaRepository<FinalOrder, Long>{
     List<FinalOrder> findAllByOrderByDateDesc();

    // active orders for a user, sorted by date descending
    List<FinalOrder> findByUserIdOrderByDateDesc(Long userId);

}
