package dev.capitolguide.refresh;

import java.time.Instant;

public record DataRefreshResponseDto(Instant completedAt, Integer memberCount)
{
}
