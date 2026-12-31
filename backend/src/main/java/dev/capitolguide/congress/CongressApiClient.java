package dev.capitolguide.congress;

import dev.capitolguide.congress.dto.MemberDetailResponseDto;
import dev.capitolguide.congress.dto.MemberListResponseDto;
import dev.capitolguide.congress.dto.MemberSummaryDto;
import dev.capitolguide.congress.dto.SponsoredLegislationDto;
import dev.capitolguide.congress.dto.SponsoredLegislationResponseDto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.retry.RetryPolicy;
import org.springframework.core.retry.RetryTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

/**
 * Reads member records from the Congress.gov API. Only the importer calls it; visitors are served from our database.
 */
@Component
public class CongressApiClient
{
    /** The largest page Congress.gov returns. */
    private static final int PAGE_SIZE = 250;
    private static final int MAX_RETRIES = 3;

    private final String apiKey;
    private final RestClient restClient;
    private final RetryTemplate retryTemplate;

    public CongressApiClient(@Value("${CONGRESS_API_KEY:}") String apiKey,
                             @Value("${congress.api.base-url}") String baseUrl,
                             @Value("${congress.api.retry-delay}") Duration retryDelay,
                             RestClient.Builder builder)
    {
        this.apiKey = apiKey;
        this.restClient = builder.baseUrl(baseUrl).build();
        this.retryTemplate = new RetryTemplate(retryTemporaryFailures(retryDelay));
    }

    public List<MemberSummaryDto> fetchAllMembers()
    {
        int offset = 0;
        MemberListResponseDto page = fetchMembers(offset);
        List<MemberSummaryDto> allMembers = new ArrayList<>(page.getMembers());

        while (page.getPagination().getNext() != null)
        {
            offset += PAGE_SIZE;
            page = fetchMembers(offset);
            allMembers.addAll(page.getMembers());
        }

        requireCompleteList(allMembers.size(), page.getPagination().getCount());
        return allMembers;
    }

    public MemberListResponseDto fetchMembers(int offset)
    {
        MemberListResponseDto response = get(MemberListResponseDto.class,
                "/member?currentMember=true&format=json&limit={limit}&offset={offset}", PAGE_SIZE, offset);

        if (response == null || response.getMembers() == null || response.getPagination() == null)
        {
            throw new IllegalStateException("Congress.gov returned no member list at offset " + offset);
        }
        return response;
    }

    public MemberDetailResponseDto fetchDetailMember(String bioguideId)
    {
        MemberDetailResponseDto response = get(MemberDetailResponseDto.class,
                "/member/{bioguideId}?format=json", bioguideId);

        if (response == null || response.getMember() == null)
        {
            throw new IllegalStateException("Congress.gov returned no member details for ID " + bioguideId);
        }
        return response;
    }

    /**
     * Returns the newest page of a member's sponsored legislation, which mixes bills with amendments.
     */
    public List<SponsoredLegislationDto> fetchRecentSponsoredLegislation(String bioguideId)
    {
        SponsoredLegislationResponseDto response = get(SponsoredLegislationResponseDto.class,
                "/member/{bioguideId}/sponsored-legislation?format=json&limit={limit}", bioguideId, PAGE_SIZE);

        if (response == null || response.sponsoredLegislation() == null)
        {
            throw new IllegalStateException("Congress.gov returned no sponsored legislation list for ID " + bioguideId);
        }
        return response.sponsoredLegislation();
    }

    private <T> T get(Class<T> responseType, String uri, Object... uriVariables)
    {
        String key = requireApiKey();

        return retryTemplate.invoke(() -> restClient.get()
                .uri(uri, uriVariables)
                .header("X-Api-Key", key)
                .retrieve()
                .body(responseType));
    }

    private String requireApiKey()
    {
        if (apiKey == null || apiKey.isBlank())
        {
            throw new IllegalStateException("Set CONGRESS_API_KEY before fetching records from Congress.gov");
        }
        return apiKey;
    }

    /**
     * Retries rate limiting, server errors and connection problems, doubling the delay each time.
     * Other failures, such as a rejected API key, would fail again, so they are reported immediately.
     */
    private static RetryPolicy retryTemporaryFailures(Duration initialDelay)
    {
        return RetryPolicy.builder()
                .maxRetries(MAX_RETRIES)
                .delay(initialDelay)
                .multiplier(2)
                .includes(HttpClientErrorException.TooManyRequests.class,
                        HttpServerErrorException.class,
                        ResourceAccessException.class)
                .build();
    }

    /**
     * An import removes saved members that are missing from this list, so a partial list must never be accepted.
     */
    private static void requireCompleteList(int received, Integer expected)
    {
        if (expected == null || received != expected)
        {
            throw new IllegalStateException(
                    "Congress.gov returned " + received + " members but reported " + expected);
        }
    }
}
