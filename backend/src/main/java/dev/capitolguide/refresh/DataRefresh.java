package dev.capitolguide.refresh;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Records one successful import. It is saved in the import's own transaction, so a failed import leaves no record.
 */
@Entity
@Table(name = "data_refreshes")
public class DataRefresh
{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Instant completedAt;
    private Integer memberCount;

    /** Used by JPA when it loads a saved row. */
    protected DataRefresh()
    {
    }

    public DataRefresh(Instant completedAt, Integer memberCount)
    {
        this.completedAt = completedAt;
        this.memberCount = memberCount;
    }

    public Long getId()
    {
        return id;
    }

    public Instant getCompletedAt()
    {
        return completedAt;
    }

    public Integer getMemberCount()
    {
        return memberCount;
    }
}
