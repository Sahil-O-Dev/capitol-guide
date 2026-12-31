package dev.capitolguide.refresh;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DataRefreshRepository extends JpaRepository<DataRefresh, Long>
{
    Optional<DataRefresh> findFirstByOrderByCompletedAtDesc();
}
