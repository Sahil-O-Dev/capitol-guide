package dev.capitolguide.member;

import java.util.List;

/**
 * A complete set of current members and their related records, ready to replace the saved directory.
 */
public record PreparedMembers(
        List<Member> members,
        List<MemberTerm> terms,
        List<MemberPartyHistory> partyHistory,
        List<SponsoredBill> sponsoredBills
)
{
}
