package dev.capitolguide.refresh;

import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.Instant;
import java.util.Optional;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class DataRefreshControllerTest {
    private final DataRefreshRepository refreshes = mock(DataRefreshRepository.class);
    private final MockMvc mvc = MockMvcBuilders.standaloneSetup(new DataRefreshController(refreshes)).build();

    @Test
    void returnsTheLatestSuccessfulImport() throws Exception {
        when(refreshes.findFirstByOrderByCompletedAtDesc())
                .thenReturn(Optional.of(new DataRefresh(Instant.parse("2026-12-22T19:50:00Z"), 538)));

        mvc.perform(get("/api/refreshes/latest"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.completedAt").value("2026-12-22T19:50:00Z"))
                .andExpect(jsonPath("$.memberCount").value(538));
    }

    @Test
    void returns404BeforeAnyImportIsRecorded() throws Exception {
        when(refreshes.findFirstByOrderByCompletedAtDesc()).thenReturn(Optional.empty());

        mvc.perform(get("/api/refreshes/latest")).andExpect(status().isNotFound());
    }
}
