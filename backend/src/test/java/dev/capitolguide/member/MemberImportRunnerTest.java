package dev.capitolguide.member;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

class MemberImportRunnerTest {
    private final MemberPreparationService preparation = mock(MemberPreparationService.class);
    private final MemberImportService imports = mock(MemberImportService.class);
    private final MemberImportRunner runner = new MemberImportRunner(preparation, imports);

    @Test
    void savesPreparedMembers() {
        PreparedMembers prepared = new PreparedMembers(
                List.of(new Member()), List.of(new MemberTerm()),
                List.of(new MemberPartyHistory()), List.of(new SponsoredBill()));
        when(preparation.prepareMembers()).thenReturn(prepared);

        runner.run(null);

        verify(imports).saveMembers(same(prepared));
    }

    @Test
    void doesNotSaveWhenPreparationFails() {
        when(preparation.prepareMembers()).thenThrow(new IllegalStateException("Fictional API failure"));

        assertThrows(IllegalStateException.class, () -> runner.run(null));

        verifyNoInteractions(imports);
    }
}
