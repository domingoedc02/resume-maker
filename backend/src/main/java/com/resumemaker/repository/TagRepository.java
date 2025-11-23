package com.resumemaker.repository;

import com.resumemaker.entity.Tag;
import com.resumemaker.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface TagRepository extends JpaRepository<Tag, UUID> {

    List<Tag> findByUserOrderByNameAsc(User user);

    Optional<Tag> findByIdAndUser(UUID id, User user);

    boolean existsByNameAndUser(String name, User user);
}
