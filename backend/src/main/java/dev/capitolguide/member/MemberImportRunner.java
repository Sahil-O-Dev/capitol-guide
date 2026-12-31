package dev.capitolguide.member;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

/**
 * Runs one import at startup when the congress-import profile is active.
 */
@Component
@Profile("congress-import")
public class MemberImportRunner implements ApplicationRunner
{
    private static final Logger log = LoggerFactory.getLogger(MemberImportRunner.class);

    private final MemberPreparationService memberPreparationService;
    private final MemberImportService memberImportService;

    public MemberImportRunner(MemberPreparationService memberPreparationService,
                              MemberImportService memberImportService)
    {
        this.memberPreparationService = memberPreparationService;
        this.memberImportService = memberImportService;
    }

    @Override
    public void run(ApplicationArguments args)
    {
        log.info("Fetching current members from Congress.gov. This takes several minutes.");
        PreparedMembers prepared = memberPreparationService.prepareMembers();

        memberImportService.saveMembers(prepared);
        log.info("Saved {} members and {} sponsored bills.",
                prepared.members().size(), prepared.sponsoredBills().size());
    }
}
