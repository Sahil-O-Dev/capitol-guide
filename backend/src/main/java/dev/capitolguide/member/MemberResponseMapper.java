package dev.capitolguide.member;

import dev.capitolguide.member.dto.MemberProfileResponseDto;
import dev.capitolguide.member.dto.MemberResponseDto;
import dev.capitolguide.member.dto.MemberTermResponseDto;
import dev.capitolguide.member.dto.PartyHistoryResponseDto;
import dev.capitolguide.member.dto.SponsoredBillResponseDto;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Converts saved entities into the JSON shapes returned to the frontend.
 */
@Component
public class MemberResponseMapper
{
    public List<MemberResponseDto> toDtoList(List<Member> members)
    {
        return members.stream().map(this::toDto).toList();
    }

    public MemberResponseDto toDto(Member member)
    {
        MemberResponseDto response = new MemberResponseDto();
        response.setBioguideId(member.getBioguideId());
        response.setName(member.getName());
        response.setPartyName(member.getPartyName());
        response.setState(member.getState());
        response.setChamber(member.getChamber());
        response.setDistrict(member.getDistrict());
        response.setImageUrl(member.getImageUrl());
        response.setImageAttribution(member.getImageAttribution());
        return response;
    }

    public MemberProfileResponseDto toProfileDto(Member member,
                                                 List<MemberTerm> terms,
                                                 List<MemberPartyHistory> partyHistory,
                                                 List<SponsoredBill> sponsoredBills)
    {
        MemberProfileResponseDto response = new MemberProfileResponseDto();
        response.setBioguideId(member.getBioguideId());
        response.setName(member.getName());
        response.setPartyName(member.getPartyName());
        response.setState(member.getState());
        response.setChamber(member.getChamber());
        response.setDistrict(member.getDistrict());
        response.setChamberStartYear(member.getChamberStartYear());
        response.setImageUrl(member.getImageUrl());
        response.setImageAttribution(member.getImageAttribution());
        response.setOfficialWebsiteUrl(member.getOfficialWebsiteUrl());
        response.setCurrentMember(member.getCurrentMember());
        response.setSourceUpdateDate(member.getSourceUpdateDate());
        response.setTerms(terms.stream().map(this::toTermDto).toList());
        response.setPartyHistory(partyHistory.stream().map(this::toPartyHistoryDto).toList());
        response.setSponsoredBills(sponsoredBills.stream().map(this::toSponsoredBillDto).toList());
        return response;
    }

    private MemberTermResponseDto toTermDto(MemberTerm term)
    {
        MemberTermResponseDto response = new MemberTermResponseDto();
        response.setChamber(term.getChamber());
        response.setCongress(term.getCongress());
        response.setDistrict(term.getDistrict());
        response.setMemberType(term.getMemberType());
        response.setStartYear(term.getStartYear());
        response.setEndYear(term.getEndYear());
        response.setStateCode(term.getStateCode());
        response.setStateName(term.getStateName());
        return response;
    }

    private PartyHistoryResponseDto toPartyHistoryDto(MemberPartyHistory entry)
    {
        PartyHistoryResponseDto response = new PartyHistoryResponseDto();
        response.setPartyAbbreviation(entry.getPartyAbbreviation());
        response.setPartyName(entry.getPartyName());
        response.setStartYear(entry.getStartYear());
        response.setEndYear(entry.getEndYear());
        return response;
    }

    private SponsoredBillResponseDto toSponsoredBillDto(SponsoredBill bill)
    {
        return new SponsoredBillResponseDto(
                bill.getCongress(),
                bill.getBillType(),
                bill.getBillNumber(),
                bill.getTitle(),
                bill.getIntroducedDate(),
                bill.getPolicyArea(),
                bill.getLatestAction(),
                bill.getLatestActionDate());
    }
}
