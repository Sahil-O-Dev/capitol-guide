package dev.capitolguide.congress.dto;

import java.time.LocalDate;

/**
 * One entry in a member's sponsored legislation: a bill, a resolution or an amendment.
 */
public record SponsoredLegislationDto(
        Integer congress,
        String type,
        String number,
        String title,
        LocalDate introducedDate,
        PolicyArea policyArea,
        LatestAction latestAction
)
{
    public record PolicyArea(String name)
    {
    }

    public record LatestAction(LocalDate actionDate, String text)
    {
    }

    /**
     * Amendments share this list but have no type, bill number or title.
     */
    public boolean describesBill()
    {
        return congress != null && type != null && number != null && title != null && introducedDate != null;
    }
}
