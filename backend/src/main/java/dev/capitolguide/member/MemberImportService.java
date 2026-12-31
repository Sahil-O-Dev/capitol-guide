package dev.capitolguide.member;

import dev.capitolguide.refresh.DataRefresh;
import dev.capitolguide.refresh.DataRefreshRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Second half of an import: replaces the saved directory with a prepared one.
 */
@Service
public class MemberImportService
{
    private final MemberRepository memberRepository;
    private final MemberTermRepository memberTermRepository;
    private final MemberPartyHistoryRepository memberPartyHistoryRepository;
    private final SponsoredBillRepository sponsoredBillRepository;
    private final DataRefreshRepository dataRefreshRepository;

    public MemberImportService(MemberRepository memberRepository,
                               MemberTermRepository memberTermRepository,
                               MemberPartyHistoryRepository memberPartyHistoryRepository,
                               SponsoredBillRepository sponsoredBillRepository,
                               DataRefreshRepository dataRefreshRepository)
    {
        this.memberRepository = memberRepository;
        this.memberTermRepository = memberTermRepository;
        this.memberPartyHistoryRepository = memberPartyHistoryRepository;
        this.sponsoredBillRepository = sponsoredBillRepository;
        this.dataRefreshRepository = dataRefreshRepository;
    }

    /**
     * Saves a complete snapshot, not a partial update: members missing from it are removed.
     * Everything happens in one transaction, so a failure restores the previous directory.
     */
    @Transactional
    public void saveMembers(PreparedMembers prepared)
    {
        Set<String> incomingIds = requireUniqueIds(prepared.members());

        // Related records have no stable source ID, so replace them all instead of matching old rows to new ones.
        memberTermRepository.deleteAllInBatch();
        memberPartyHistoryRepository.deleteAllInBatch();
        sponsoredBillRepository.deleteAllInBatch();
        deleteMembersExcept(incomingIds);

        memberRepository.saveAll(prepared.members());
        memberTermRepository.saveAll(prepared.terms());
        memberPartyHistoryRepository.saveAll(prepared.partyHistory());
        sponsoredBillRepository.saveAll(prepared.sponsoredBills());

        dataRefreshRepository.save(new DataRefresh(Instant.now(), prepared.members().size()));
    }

    private Set<String> requireUniqueIds(List<Member> members)
    {
        if (members.isEmpty())
        {
            throw new IllegalStateException("Refusing to replace members with an empty import");
        }

        Set<String> ids = new HashSet<>();
        for (Member member : members)
        {
            if (!ids.add(member.getBioguideId()))
            {
                throw new IllegalStateException("Duplicate member ID in import: " + member.getBioguideId());
            }
        }
        return ids;
    }

    private void deleteMembersExcept(Set<String> incomingIds)
    {
        for (Member savedMember : memberRepository.findAll())
        {
            if (!incomingIds.contains(savedMember.getBioguideId()))
            {
                memberRepository.delete(savedMember);
            }
        }
    }
}
