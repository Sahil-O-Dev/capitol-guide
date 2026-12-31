package dev.capitolguide.member.dto;

import java.time.LocalDate;

public record SponsoredBillResponseDto(
        Integer congress,
        String billType,
        String billNumber,
        String title,
        LocalDate introducedDate,
        String policyArea,
        String latestAction,
        LocalDate latestActionDate
)
{
}
