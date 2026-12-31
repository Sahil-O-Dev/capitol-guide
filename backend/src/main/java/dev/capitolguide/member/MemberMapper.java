package dev.capitolguide.member;

import dev.capitolguide.congress.dto.MemberDetailDto;
import dev.capitolguide.congress.dto.MemberDetailTermDto;
import dev.capitolguide.congress.dto.MemberSummaryDto;
import dev.capitolguide.congress.dto.PartyHistoryDto;
import dev.capitolguide.congress.dto.SponsoredLegislationDto;
import dev.capitolguide.congress.dto.TermDto;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.format.DateTimeParseException;
import java.util.Objects;

/**
 * Converts Congress.gov records into the entities saved in our database.
 */
@Component
public class MemberMapper
{
    public MemberPartyHistory toMemberPartyHistory(PartyHistoryDto source, Member member)
    {
        Objects.requireNonNull(source, "Party history source must not be null");
        Objects.requireNonNull(member, "Member must not be null");

        MemberPartyHistory history = new MemberPartyHistory();
        history.setMember(member);
        history.setPartyAbbreviation(source.getPartyAbbreviation());
        history.setPartyName(source.getPartyName());
        history.setStartYear(source.getStartYear());
        history.setEndYear(source.getEndYear());
        return history;
    }

    public MemberTerm toMemberTerm(MemberDetailTermDto source, Member member)
    {
        Objects.requireNonNull(source, "Term source must not be null");
        Objects.requireNonNull(member, "Member must not be null");

        MemberTerm term = new MemberTerm();
        term.setMember(member);
        term.setChamber(source.getChamber());
        term.setCongress(source.getCongress());
        term.setDistrict(source.getDistrict());
        term.setMemberType(source.getMemberType());
        term.setStartYear(source.getStartYear());
        term.setEndYear(source.getEndYear());
        term.setStateCode(source.getStateCode());
        term.setStateName(source.getStateName());
        return term;
    }

    public Member toMember(MemberSummaryDto source)
    {
        Member member = new Member();
        TermDto latestTerm = source.getTerms().getItem().getLast();

        member.setBioguideId(source.getBioguideId());
        member.setName(source.getName());
        member.setPartyName(source.getPartyName());
        member.setState(source.getState());
        member.setDistrict(source.getDistrict());
        member.setChamber(latestTerm.getChamber());
        member.setChamberStartYear(latestTerm.getStartYear());

        if (source.getDepiction() != null)
        {
            member.setImageUrl(source.getDepiction().getImageUrl());
            member.setImageAttribution(source.getDepiction().getAttribution());
        }

        return member;
    }

    public void updateDetails(Member member, MemberDetailDto source)
    {
        member.setOfficialWebsiteUrl(source.getOfficialWebsiteUrl());
        member.setCurrentMember(source.getCurrentMember());
        member.setSourceUpdateDate(parseUpdateDate(source.getUpdateDate(), member.getBioguideId()));
    }

    public SponsoredBill toSponsoredBill(SponsoredLegislationDto source, Member member)
    {
        SponsoredBill bill = new SponsoredBill();
        bill.setMember(member);
        bill.setCongress(source.congress());
        bill.setBillType(source.type());
        bill.setBillNumber(source.number());
        bill.setTitle(source.title());
        bill.setIntroducedDate(source.introducedDate());

        if (source.policyArea() != null)
        {
            bill.setPolicyArea(source.policyArea().name());
        }
        if (source.latestAction() != null)
        {
            bill.setLatestAction(source.latestAction().text());
            bill.setLatestActionDate(source.latestAction().actionDate());
        }
        return bill;
    }

    private Instant parseUpdateDate(String updateDate, String bioguideId)
    {
        if (updateDate == null || updateDate.isBlank())
        {
            return null;
        }

        try
        {
            return Instant.parse(updateDate);
        }
        catch (DateTimeParseException exception)
        {
            throw new IllegalArgumentException(
                    "Congress.gov returned an invalid update date for ID " + bioguideId, exception);
        }
    }
}
