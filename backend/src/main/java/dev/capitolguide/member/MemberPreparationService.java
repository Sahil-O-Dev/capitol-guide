package dev.capitolguide.member;

import dev.capitolguide.congress.CongressApiClient;
import dev.capitolguide.congress.dto.MemberDetailDto;
import dev.capitolguide.congress.dto.MemberDetailTermDto;
import dev.capitolguide.congress.dto.MemberSummaryDto;
import dev.capitolguide.congress.dto.PartyHistoryDto;
import dev.capitolguide.congress.dto.SponsoredLegislationDto;
import dev.capitolguide.congress.dto.TermDto;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.Set;

/**
 * First half of an import: fetches, checks and converts every member without touching the database.
 * Any failure stops the import here, leaving the saved directory unchanged.
 */
@Service
public class MemberPreparationService
{
    static final int MAX_BILLS_PER_MEMBER = 10;

    private static final Set<String> CHAMBERS = Set.of("Senate", "House of Representatives");

    private final CongressApiClient congressApiClient;
    private final MemberMapper memberMapper;

    public MemberPreparationService(CongressApiClient congressApiClient, MemberMapper memberMapper)
    {
        this.congressApiClient = congressApiClient;
        this.memberMapper = memberMapper;
    }

    public PreparedMembers prepareMembers()
    {
        List<Member> members = new ArrayList<>();
        List<MemberTerm> terms = new ArrayList<>();
        List<MemberPartyHistory> partyHistory = new ArrayList<>();
        List<SponsoredBill> sponsoredBills = new ArrayList<>();

        for (MemberSummaryDto summary : congressApiClient.fetchAllMembers())
        {
            validateSummary(summary);
            MemberDetailDto detail = fetchDetail(summary.getBioguideId());

            Member member = memberMapper.toMember(summary);
            memberMapper.updateDetails(member, detail);
            members.add(member);

            for (MemberDetailTermDto term : detail.getTerms())
            {
                terms.add(memberMapper.toMemberTerm(term, member));
            }
            for (PartyHistoryDto party : detail.getPartyHistory())
            {
                partyHistory.add(memberMapper.toMemberPartyHistory(party, member));
            }
            for (SponsoredLegislationDto bill : fetchRecentBills(member.getBioguideId()))
            {
                sponsoredBills.add(memberMapper.toSponsoredBill(bill, member));
            }
        }

        return new PreparedMembers(members, terms, partyHistory, sponsoredBills);
    }

    private MemberDetailDto fetchDetail(String bioguideId)
    {
        MemberDetailDto detail = congressApiClient.fetchDetailMember(bioguideId).getMember();

        if (!bioguideId.equals(detail.getBioguideId()))
        {
            throw new IllegalStateException("Congress.gov returned mismatched member details for ID " + bioguideId);
        }
        requireCompleteHistory(detail.getTerms(), "service terms", bioguideId);
        requireCompleteHistory(detail.getPartyHistory(), "party history", bioguideId);
        return detail;
    }

    /**
     * Congress.gov only roughly orders this list by date, so sort it before keeping the newest bills.
     */
    private List<SponsoredLegislationDto> fetchRecentBills(String bioguideId)
    {
        return congressApiClient.fetchRecentSponsoredLegislation(bioguideId).stream()
                .filter(SponsoredLegislationDto::describesBill)
                .sorted(Comparator.comparing(SponsoredLegislationDto::introducedDate).reversed())
                .limit(MAX_BILLS_PER_MEMBER)
                .toList();
    }

    private void validateSummary(MemberSummaryDto summary)
    {
        if (summary == null)
        {
            throw new IllegalStateException("Congress.gov returned a null member summary");
        }

        String id = summary.getBioguideId();
        if (id == null || id.isBlank())
        {
            throw new IllegalStateException("Congress.gov returned a member summary without a Bioguide ID");
        }
        requireText(summary.getName(), "name", id);
        requireText(summary.getPartyName(), "party name", id);
        requireText(summary.getState(), "state", id);

        if (summary.getTerms() == null || summary.getTerms().getItem() == null
                || summary.getTerms().getItem().isEmpty())
        {
            throw new IllegalStateException("Congress.gov returned no summary service terms for ID " + id);
        }
        TermDto latestTerm = summary.getTerms().getItem().getLast();
        if (latestTerm == null || latestTerm.getChamber() == null || !CHAMBERS.contains(latestTerm.getChamber()))
        {
            throw new IllegalStateException("Congress.gov returned a missing or unsupported chamber for ID " + id);
        }
    }

    private void requireText(String value, String field, String id)
    {
        if (value == null || value.isBlank())
        {
            throw new IllegalStateException("Congress.gov returned a missing or blank " + field + " for ID " + id);
        }
    }

    /**
     * An empty history is valid. A missing list or entry means the response is incomplete.
     */
    private void requireCompleteHistory(List<?> entries, String field, String id)
    {
        if (entries == null || entries.stream().anyMatch(Objects::isNull))
        {
            throw new IllegalStateException("Congress.gov returned incomplete " + field + " for ID " + id);
        }
    }
}
