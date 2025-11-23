package com.resumemaker.repository;

import com.resumemaker.entity.Folder;
import com.resumemaker.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FolderRepository extends JpaRepository<Folder, UUID> {

    List<Folder> findByUserOrderByNameAsc(User user);

    Optional<Folder> findByIdAndUser(UUID id, User user);

    boolean existsByNameAndUser(String name, User user);
}
