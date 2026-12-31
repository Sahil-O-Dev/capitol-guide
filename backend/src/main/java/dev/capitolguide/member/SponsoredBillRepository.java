package dev.capitolguide.member;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SponsoredBillRepository extends JpaRepository<SponsoredBill, Long>
{
    List<SponsoredBill> findByMember_BioguideIdOrderByIntroducedDateDescIdAsc(String bioguideId);
}
