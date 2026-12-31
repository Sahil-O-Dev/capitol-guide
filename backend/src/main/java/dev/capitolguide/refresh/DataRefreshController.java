package dev.capitolguide.refresh;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class DataRefreshController
{
    private final DataRefreshRepository dataRefreshRepository;

    public DataRefreshController(DataRefreshRepository dataRefreshRepository)
    {
        this.dataRefreshRepository = dataRefreshRepository;
    }

    @GetMapping("/api/refreshes/latest")
    public DataRefreshResponseDto getLatestRefresh()
    {
        DataRefresh refresh = dataRefreshRepository.findFirstByOrderByCompletedAtDesc()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No import has been recorded"));

        return new DataRefreshResponseDto(refresh.getCompletedAt(), refresh.getMemberCount());
    }
}
