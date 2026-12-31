package dev.capitolguide.member;
import dev.capitolguide.congress.dto.MemberSummaryDto;
import dev.capitolguide.congress.dto.MemberDetailDto;
import dev.capitolguide.congress.dto.MemberDetailTermDto;
import dev.capitolguide.congress.dto.PartyHistoryDto;
import dev.capitolguide.congress.dto.SponsoredLegislationDto;
import dev.capitolguide.congress.dto.TermDto;
import dev.capitolguide.congress.dto.TermListDto;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.time.Instant;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;

public class MemberMapperTest
{
    @Test
    void mapsPartyHistoryFieldsAndLinksTheSameMember() {
        Member member = new Member();
        member.setBioguideId("DEV_PARTY_MAP001");
        PartyHistoryDto source = new PartyHistoryDto();
        source.setPartyAbbreviation("T");
        source.setPartyName("Fictional Test Party");
        source.setStartYear(2020);
        source.setEndYear(2024);

        MemberPartyHistory result = new MemberMapper().toMemberPartyHistory(source, member);

        assertSame(member, result.getMember());
        assertNull(result.getId());
        assertEquals("T", result.getPartyAbbreviation());
        assertEquals("Fictional Test Party", result.getPartyName());
        assertEquals(2020, result.getStartYear());
        assertEquals(2024, result.getEndYear());
    }

    @Test
    void keepsMissingPartyHistoryFieldsNull() {
        Member member = new Member();
        PartyHistoryDto source = new PartyHistoryDto();
        source.setPartyName("Fictional Test Party");

        MemberPartyHistory result = new MemberMapper().toMemberPartyHistory(source, member);

        assertSame(member, result.getMember());
        assertEquals("Fictional Test Party", result.getPartyName());
        assertNull(result.getPartyAbbreviation());
        assertNull(result.getStartYear());
        assertNull(result.getEndYear());
    }

    @Test
    void rejectsPartyHistoryMappingWithoutAMember() {
        assertThrows(NullPointerException.class,
                () -> new MemberMapper().toMemberPartyHistory(new PartyHistoryDto(), null));
    }

    @Test
    void rejectsPartyHistoryMappingWithoutASource() {
        assertThrows(NullPointerException.class,
                () -> new MemberMapper().toMemberPartyHistory(null, new Member()));
    }

    @Test
    void mapsTermFieldsAndLinksTheSameMember() {
        Member member = new Member();
        member.setBioguideId("DEV_TERM_MAP001");
        MemberDetailTermDto source = new MemberDetailTermDto();
        source.setChamber("House of Representatives");
        source.setCongress(118);
        source.setDistrict(1);
        source.setMemberType("Representative");
        source.setStartYear(2023);
        source.setEndYear(2025);
        source.setStateCode("VA");
        source.setStateName("Virginia");

        MemberTerm result = new MemberMapper().toMemberTerm(source, member);

        assertSame(member, result.getMember());
        assertNull(result.getId());
        assertEquals("House of Representatives", result.getChamber());
        assertEquals(118, result.getCongress());
        assertEquals(1, result.getDistrict());
        assertEquals("Representative", result.getMemberType());
        assertEquals(2023, result.getStartYear());
        assertEquals(2025, result.getEndYear());
        assertEquals("VA", result.getStateCode());
        assertEquals("Virginia", result.getStateName());
    }

    @Test
    void keepsMissingTermFieldsNull() {
        Member member = new Member();
        MemberDetailTermDto source = new MemberDetailTermDto();
        source.setChamber("Senate");
        source.setStartYear(2025);

        MemberTerm result = new MemberMapper().toMemberTerm(source, member);

        assertSame(member, result.getMember());
        assertEquals("Senate", result.getChamber());
        assertEquals(2025, result.getStartYear());
        assertNull(result.getEndYear());
        assertNull(result.getDistrict());
        assertNull(result.getCongress());
        assertNull(result.getMemberType());
        assertNull(result.getStateCode());
        assertNull(result.getStateName());
    }

    @Test
    void rejectsTermMappingWithoutAMember() {
        assertThrows(NullPointerException.class,
                () -> new MemberMapper().toMemberTerm(new MemberDetailTermDto(), null));
    }

    @Test
    void rejectsTermMappingWithoutASource() {
        assertThrows(NullPointerException.class,
                () -> new MemberMapper().toMemberTerm(null, new Member()));
    }

    @Test
    void addsDetailsToTheMember() {
        Member member = new Member();
        member.setBioguideId("DEV001");
        member.setName("Fictional Member");
        MemberDetailDto detail = new MemberDetailDto();
        detail.setOfficialWebsiteUrl("https://example.com/fictional-member");
        detail.setCurrentMember(true);
        detail.setUpdateDate("2026-11-05T08:36:10Z");

        new MemberMapper().updateDetails(member, detail);

        assertEquals("Fictional Member", member.getName());
        assertEquals("https://example.com/fictional-member", member.getOfficialWebsiteUrl());
        assertEquals(Boolean.TRUE, member.getCurrentMember());
        assertEquals(Instant.parse("2026-11-05T08:36:10Z"), member.getSourceUpdateDate());
    }

    @Test
    void allowsMissingOptionalDetails() {
        for (String date : new String[] {null, "", "   "}) {
            Member member = new Member();
            member.setSourceUpdateDate(Instant.parse("2026-11-05T08:36:10Z"));
            MemberDetailDto detail = new MemberDetailDto();
            detail.setUpdateDate(date);

            new MemberMapper().updateDetails(member, detail);

            assertNull(member.getSourceUpdateDate());
            assertNull(member.getOfficialWebsiteUrl());
            assertNull(member.getCurrentMember());
        }
    }

    @Test
    void rejectsMalformedSourceDateWithMemberId() {
        Member member = new Member();
        member.setBioguideId("DEV001");
        MemberDetailDto detail = new MemberDetailDto();
        detail.setUpdateDate("not-a-date");

        IllegalArgumentException error = assertThrows(IllegalArgumentException.class,
                () -> new MemberMapper().updateDetails(member, detail));

        assertEquals("Congress.gov returned an invalid update date for ID DEV001", error.getMessage());
    }

    @Test
    void mapsLatestChamber()
    {
        MemberSummaryDto source = new MemberSummaryDto();
        source.setBioguideId("DEV001");
        source.setName("Development Member");
        source.setPartyName("Test Party");
        source.setState("Virginia");


        TermDto house = new TermDto();
        house.setChamber("House of Representatives");
        house.setStartYear(2009);

        TermDto senate = new TermDto();
        senate.setChamber("Senate");
        senate.setStartYear(2013);

        TermListDto terms = new TermListDto();
        terms.setItem(List.of(house, senate));
        source.setTerms(terms);

        MemberMapper mapper = new MemberMapper();
        Member result = mapper.toMember(source);

        assertEquals("Development Member", result.getName());
        assertEquals("Senate", result.getChamber());
        assertEquals(2013, result.getChamberStartYear());
    }

    @Test
    void mapsASponsoredBill() {
        Member member = new Member();
        SponsoredLegislationDto source = new SponsoredLegislationDto(
                119, "HR", "42", "Fictional Test Act", LocalDate.parse("2026-02-03"),
                new SponsoredLegislationDto.PolicyArea("Education"),
                new SponsoredLegislationDto.LatestAction(LocalDate.parse("2026-02-04"), "Passed House."));

        SponsoredBill result = new MemberMapper().toSponsoredBill(source, member);

        assertSame(member, result.getMember());
        assertEquals(119, result.getCongress());
        assertEquals("HR", result.getBillType());
        assertEquals("42", result.getBillNumber());
        assertEquals("Fictional Test Act", result.getTitle());
        assertEquals(LocalDate.parse("2026-02-03"), result.getIntroducedDate());
        assertEquals("Education", result.getPolicyArea());
        assertEquals("Passed House.", result.getLatestAction());
        assertEquals(LocalDate.parse("2026-02-04"), result.getLatestActionDate());
    }

    @Test
    void allowsASponsoredBillWithoutAPolicyAreaOrAction() {
        SponsoredLegislationDto source = new SponsoredLegislationDto(
                119, "HR", "42", "Fictional Test Act", LocalDate.parse("2026-02-03"), null, null);

        SponsoredBill result = new MemberMapper().toSponsoredBill(source, new Member());

        assertNull(result.getPolicyArea());
        assertNull(result.getLatestAction());
        assertNull(result.getLatestActionDate());
    }
}
